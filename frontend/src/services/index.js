// Services layer entry point
import { studentService as mockStudent } from "./studentService";
import { roomService as mockRoom } from "./roomService";
import { allotmentService as mockAllotment } from "./allotmentService";
import { billingService as mockBilling } from "./billingService";
import { paymentService as mockPayment } from "./paymentService";
import { complaintService as mockComplaint } from "./complaintService";
import { messService as messApi } from "./messService";
import { notificationService as mockNotification } from "./notificationService";
import { noticeService as mockNotice } from "./noticeService";
import { profileService as mockProfile } from "./profileService";
import { settingsService as mockSettings } from "./settingsService";
import { studentsService as mockStudents } from "./studentsService";
import { reportService as mockReport } from "./reportService";
import { auditService as mockAudit } from "./auditService";
import { apiServices } from "./apiStub";

const isMock = import.meta.env.VITE_USE_MOCK !== "false";

export const studentService = isMock ? mockStudent : apiServices.student;
export const roomService = isMock ? mockRoom : apiServices.room;
export const allotmentService = isMock ? mockAllotment : apiServices.allotment || mockAllotment;
export const billingService = isMock ? mockBilling : apiServices.billing;
export const paymentService = isMock ? mockPayment : apiServices.payment;
export const complaintService = isMock ? mockComplaint : apiServices.complaint;
export const messService = messApi;
export const notificationService = isMock ? mockNotification : apiServices.notification;
export const noticeService = isMock ? mockNotice : apiServices.notice || mockNotice;
export const profileService = isMock ? mockProfile : apiServices.profile;
export const settingsService = isMock ? mockSettings : apiServices.settings || mockSettings;
export const studentsService = isMock ? mockStudents : apiServices.students || mockStudents;
export const reportService = isMock ? mockReport : apiServices.report || mockReport;
export const auditService = isMock ? mockAudit : apiServices.audit;
export { calculateStats } from "./roomService";

export { storageEmitter, resetStore, loadStore } from "./storage";
