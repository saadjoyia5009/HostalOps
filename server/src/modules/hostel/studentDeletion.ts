import mongoose from 'mongoose'
import { AppError } from '../../middlewares/errorHandler'
import { User } from '../auth/model'
import { Room, Allotment, RoomRequest, RoomOffer } from './model'
import { Bill } from '../billing/model'
import { Complaint } from '../complaints/model'
import { Notification } from '../notices/model'
import { AuditLog } from '../audit/model'

export interface DeleteStudentResult {
  deletedStudentId: string
  studentName: string
  studentEmail: string
  releasedRoomNo: string | null
  releasedBedNo: string | null
  cancelledAllotments: number
  cancelledRequests: number
  archivedBills: number
  closedComplaints: number
  deletedNotifications: number
}

export interface DeleteStudentHooks {
  /** Optional test hook executed inside the transaction before commit to verify rollback */
  beforeCommit?: () => Promise<void> | void
}

export async function deleteStudentTransactionally(
  studentId: string,
  actorId: string,
  hooks?: DeleteStudentHooks,
): Promise<DeleteStudentResult> {
  if (!mongoose.Types.ObjectId.isValid(studentId)) {
    throw new AppError(400, 'Invalid student ID.')
  }

  if (studentId === actorId) {
    throw new AppError(403, 'You cannot delete your own account.')
  }

  const session = await mongoose.startSession()
  let result: DeleteStudentResult | null = null

  try {
    await session.withTransaction(async () => {
      const student = await User.findById(studentId).session(session)
      if (!student) {
        throw new AppError(404, 'Student not found.')
      }

      if (student.role !== 'student') {
        throw new AppError(403, 'Only student accounts can be deleted.')
      }

      const actor = actorId ? await User.findById(actorId).session(session).lean() : null
      const actorName = actor?.name || 'Admin'
      const studentObjId = student._id

      // 1. Find active allotments for this student
      const activeAllotments = await Allotment.find({
        studentId: studentObjId,
        status: 'Active',
      }).session(session)

      // Collect all room IDs that could be linked to this student
      const roomIdSet = new Set<string>()
      if (student.roomId) roomIdSet.add(student.roomId.toString())
      for (const allot of activeAllotments) {
        if (allot.roomId) roomIdSet.add(allot.roomId.toString())
      }

      const linkedRooms = await Room.find({
        $or: [
          ...(roomIdSet.size > 0 ? [{ _id: { $in: Array.from(roomIdSet) } }] : []),
          { 'beds.studentId': studentObjId },
        ],
      }).session(session)

      let releasedRoomNo: string | null = null
      let releasedBedNo: string | null = student.bedNo || null

      // 2. Release only this student's bed(s) and recalculate room occupancy & status
      for (const room of linkedRooms) {
        let modified = false
        for (const bed of room.beds) {
          const matchesStudentId = bed.studentId && bed.studentId.toString() === studentObjId.toString()
          const matchesLegacyBedNo =
            !bed.isVacant &&
            !bed.studentId &&
            student.roomId &&
            room._id.toString() === student.roomId.toString() &&
            student.bedNo &&
            bed.bedNo === student.bedNo

          if (matchesStudentId || matchesLegacyBedNo) {
            bed.isVacant = true
            bed.studentId = null
            releasedRoomNo = room.roomNo
            releasedBedNo = bed.bedNo
            modified = true
          }
        }

        if (modified) {
          room.occupiedBeds = room.beds.filter((b) => !b.isVacant).length
          if (room.status !== 'Maintenance') {
            room.status =
              room.occupiedBeds === 0
                ? 'Vacant'
                : room.occupiedBeds >= room.capacity
                  ? 'Occupied'
                  : 'Booked'
          }
          await room.save({ session })
        }
      }

      // 3. Cancel active allotments (preserving historical records)
      const allotRes = await Allotment.updateMany(
        { studentId: studentObjId, status: 'Active' },
        { $set: { status: 'Cancelled', vacatedAt: new Date() } },
        { session },
      )

      // 4. Cancel pending room requests & pending room offers
      const reqRes = await RoomRequest.updateMany(
        { studentId: studentObjId, status: 'Pending' },
        {
          $set: {
            status: 'Cancelled',
            reviewedBy: actorId || null,
            reviewedAt: new Date(),
          },
        },
        { session },
      )

      await RoomOffer.updateMany(
        { studentId: studentObjId, status: 'Pending' },
        { $set: { status: 'Cancelled', respondedAt: new Date() } },
        { session },
      )

      // 5. Archive active student bills (preserving financial history without counting in active totals)
      const billRes = await Bill.updateMany(
        {
          studentId: studentObjId,
          archived: { $ne: true },
          status: { $nin: ['Archived', 'Cancelled'] },
        },
        {
          $set: {
            status: 'Archived',
            archived: true,
            archivedAt: new Date(),
            archivedReason: 'Student deleted',
          },
        },
        { session },
      )

      // 6. Close open/in-progress/escalated complaints so no active complaint references a deleted student
      const complaintRes = await Complaint.updateMany(
        {
          studentId: studentObjId,
          status: { $in: ['Open', 'New', 'In Progress', 'In Review', 'Approved', 'Escalated'] },
        },
        {
          $set: { status: 'Rejected' },
          $push: {
            history: {
              step: 'Closed',
              remark: 'Closed automatically because student account was deleted by Admin.',
              by: actorName,
              timestamp: new Date(),
            },
          },
        },
        { session },
      )

      // 7. Remove user-scoped notifications
      const notifRes = await Notification.deleteMany({ userId: studentObjId }, { session })

      // Optional test hook to simulate mid-transaction failure
      if (hooks?.beforeCommit) {
        await hooks.beforeCommit()
      }

      // 8. Delete the student User record
      await User.deleteOne({ _id: studentObjId }, { session })

      // 9. Record immutable AuditLog entry (no passwordHash or sensitive tokens)
      await AuditLog.create(
        [
          {
            actorId: actorId || null,
            actorName,
            action: 'STUDENT_DELETED',
            entity: 'User',
            entityId: studentObjId.toString(),
            before: {
              studentId: studentObjId.toString(),
              name: student.name,
              email: student.email,
              rollNo: student.rollNo || null,
              roomNo: releasedRoomNo,
              bedNo: releasedBedNo,
            },
            after: {
              deleted: true,
              releasedRoomNo,
              releasedBedNo,
              cancelledAllotments: allotRes.modifiedCount ?? 0,
              cancelledRequests: reqRes.modifiedCount ?? 0,
              archivedBills: billRes.modifiedCount ?? 0,
              closedComplaints: complaintRes.modifiedCount ?? 0,
              deletedNotifications: notifRes.deletedCount ?? 0,
            },
          },
        ],
        { session },
      )

      result = {
        deletedStudentId: studentObjId.toString(),
        studentName: student.name,
        studentEmail: student.email,
        releasedRoomNo,
        releasedBedNo,
        cancelledAllotments: allotRes.modifiedCount ?? 0,
        cancelledRequests: reqRes.modifiedCount ?? 0,
        archivedBills: billRes.modifiedCount ?? 0,
        closedComplaints: complaintRes.modifiedCount ?? 0,
        deletedNotifications: notifRes.deletedCount ?? 0,
      }
    })
  } finally {
    await session.endSession()
  }

  if (!result) {
    throw new AppError(500, 'Student deletion transaction did not complete.')
  }

  return result
}
