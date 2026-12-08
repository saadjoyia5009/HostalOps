const demoUsers = [
  ["student@demo.com", "student", "Ayesha Khan"],
  ["admin@demo.com", "admin", "Admin Staff"],
].map(([email, role, name]) => ({ email, role, name }));

export function login(email, password) {
  const user = demoUsers.find((item) => item.email === email.toLowerCase());
  if (!user || password !== "Demo@1234")
    throw new Error("Use one of the demo accounts with password Demo@1234.");
  localStorage.setItem("hostelops-user", JSON.stringify(user));
  return user;
}
export function register(data) {
  if (demoUsers.some((user) => user.email === data.email.toLowerCase()))
    throw new Error("That email is already used by a demo account.");
  const user = { email: data.email, name: data.name, role: "student" };
  localStorage.setItem("hostelops-user", JSON.stringify(user));
  return user;
}
export function logout() {
  localStorage.removeItem("hostelops-user");
}
export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("hostelops-user"));
  } catch {
    return null;
  }
}
export { demoUsers };
