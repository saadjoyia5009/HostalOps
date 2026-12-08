import apiClient from "../lib/apiClient";

const unwrap = (response) => response.data?.data ?? response.data;
const toStudent = (student) => ({
  id: student._id,
  name: student.name,
  email: student.email,
  rollNo: student.rollNo || "—",
  department: student.department || "—",
  phone: student.phone || "—",
  roomNo: student.roomId?.roomNo || "Unassigned",
  room: student.roomId?.roomNo || "Unassigned",
  bedNo: student.bedNo || "—",
  status: student.status || "Active",
});

export const studentsService = {
  async getStudents() {
    return unwrap(await apiClient.get("/hostel/students")).map(toStudent);
  },
  async getStudentById(id) {
    return (await this.getStudents()).find((student) => student.id === id) || null;
  },
  async addStudent(studentData) {
    return toStudent(unwrap(await apiClient.post("/hostel/students", studentData)));
  },
  async deleteStudent(id) {
    return unwrap(await apiClient.delete(`/hostel/students/${id}`));
  },
};
