// ตรวจสอบว่า login แล้วหรือยัง
function checkAuth() {
  const staffUser = localStorage.getItem('staff_user');
  
  if (!staffUser) {
    // ถ้ายังไม่ login -> redirect ไป login
    window.location.href = 'login.html';
    return null;
  }
  
  return JSON.parse(staffUser);
}

// Logout
function logout() {
  if (confirm('ต้องการออกจากระบบหรือไม่?')) {
    localStorage.removeItem('staff_user');
    window.location.href = 'login.html';
  }
}

// แสดงชื่อ user ใน header
function displayUserInfo() {
  const user = checkAuth();
  if (!user) return;
  
  // หา header หรือ navbar
  const header = document.querySelector('header .container h1');
  if (header) {
    const userInfo = document.createElement('p');
    userInfo.style.fontSize = '0.9rem';
    userInfo.style.opacity = '0.9';
    userInfo.innerHTML = `👤 ${user.full_name} (${user.role})`;
    header.parentElement.appendChild(userInfo);
  }
}

// เรียกใช้ตอน page load
window.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  displayUserInfo();
});