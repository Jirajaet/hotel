// ==================== DASHBOARD ====================
async function loadDashboard() {
  const loading = document.getElementById('loading');
  const error = document.getElementById('error');
  const statsGrid = document.getElementById('statsGrid');
  const recentBookings = document.getElementById('recentBookings');

  try {
    loading.style.display = 'block';
    error.style.display = 'none';

    // Load all bookings
    const bookingsResponse = await fetchAPI('/bookings');
    const bookings = bookingsResponse.data;

    // Calculate stats
    // Calculate stats
// Calculate stats
const today = new Date().toISOString().split('T')[0];

// ไม่นับการจองที่ยกเลิก
const activeBookings = bookings.filter(b => b.status !== 'cancelled');

const pending = activeBookings.filter(b => b.status === 'pending').length;
const confirmed = activeBookings.filter(b => b.status === 'confirmed').length;
const checkedIn = activeBookings.filter(b => b.status === 'checked_in').length;

// เช็คอินวันนี้ = ที่จะเช็คอิน หรือ เช็คอินแล้ววันนี้
const todayCheckIns = activeBookings.filter(b => 
  b.check_in_date === today && 
  (b.status === 'confirmed' || b.status === 'checked_in')
).length;
    // Display stats
    statsGrid.innerHTML = `
      <div class="stat-card">
        <div class="stat-label">รอยืนยัน</div>
        <div class="stat-number">${pending}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">ยืนยันแล้ว</div>
        <div class="stat-number">${confirmed}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">เช็คอินแล้ว</div>
        <div class="stat-number">${checkedIn}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">เช็คอินวันนี้</div>
        <div class="stat-number">${todayCheckIns}</div>
      </div>
    `;

    // Display recent bookings
    const recent = bookings.slice(0, 5);
    if (recent.length > 0) {
      recentBookings.innerHTML = `
        <div class="bookings-table">
          <table>
            <thead>
              <tr>
                <th>เลขที่จอง</th>
                <th>ชื่อผู้จอง</th>
                <th>ห้อง</th>
                <th>เช็คอิน</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              ${recent.map(booking => `
                <tr>
                  <td>${booking.booking_number}</td>
                  <td>${booking.guest_name || '-'}</td>
                  <td>${booking.rooms?.room_number || '-'}</td>
                  <td>${formatDate(booking.check_in_date)}</td>
                  <td>${getStatusBadge(booking.status)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else {
      recentBookings.innerHTML = '<p class="empty-state">ยังไม่มีการจอง</p>';
    }

    loading.style.display = 'none';

  } catch (err) {
    loading.style.display = 'none';
    error.style.display = 'block';
    error.textContent = '❌ เกิดข้อผิดพลาด: ' + err.message;
  }
}

// ==================== BOOKINGS ====================
let allBookings = [];

async function loadBookings() {
  const loading = document.getElementById('loading');
  const error = document.getElementById('error');
  const container = document.getElementById('bookingsContainer');

  try {
    loading.style.display = 'block';
    error.style.display = 'none';
    container.innerHTML = '';

    const response = await fetchAPI('/bookings');
    allBookings = response.data;

    loading.style.display = 'none';
    displayBookings(allBookings);

  } catch (err) {
    loading.style.display = 'none';
    error.style.display = 'block';
    error.textContent = '❌ เกิดข้อผิดพลาด: ' + err.message;
  }
}

function filterBookings() {
  const status = document.getElementById('statusFilter').value;
  
  if (!status) {
    displayBookings(allBookings);
  } else {
    const filtered = allBookings.filter(b => b.status === status);
    displayBookings(filtered);
  }
}

function displayBookings(bookings) {
  const container = document.getElementById('bookingsContainer');

  if (bookings.length === 0) {
    container.innerHTML = '<p class="empty-state">ไม่พบการจอง</p>';
    return;
  }

  container.innerHTML = `
    <div class="bookings-table">
      <table>
        <thead>
          <tr>
            <th>เลขที่จอง</th>
            <th>ชื่อผู้จอง</th>
            <th>เบอร์โทร</th>
            <th>ห้อง</th>
            <th>เช็คอิน</th>
            <th>เช็คเอาท์</th>
            <th>ราคา</th>
            <th>สถานะ</th>
            <th>การชำระเงิน</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          ${bookings.map(booking => `
            <tr>
              <td><strong>${booking.booking_number}</strong></td>
              <td>${booking.guest_name || '-'}</td>
              <td>${booking.guest_phone || '-'}</td>
              <td>ห้อง ${booking.rooms?.room_number || '-'} (${booking.rooms?.room_types?.name || '-'})</td>
              <td>${formatDate(booking.check_in_date)}</td>
              <td>${formatDate(booking.check_out_date)}</td>
              <td>${formatPrice(booking.total_price)}</td>
              <td>${getStatusBadge(booking.status)}</td>
              <td>${getPaymentBadge(booking.payment_status)}</td>
              <td>
                ${getActionButtons(booking)}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function getStatusBadge(status) {
  const statusText = {
    pending: 'รอยืนยัน',
    confirmed: 'ยืนยันแล้ว',
    checked_in: 'เช็คอินแล้ว',
    checked_out: 'เช็คเอาท์แล้ว',
    cancelled: 'ยกเลิก'
  };
  return `<span class="status-badge status-${status}">${statusText[status] || status}</span>`;
}

function getPaymentBadge(status) {
  const statusText = {
    unpaid: 'ยังไม่ชำระ',
    paid: 'ชำระแล้ว',
    refunded: 'คืนเงินแล้ว'
  };
  const color = status === 'paid' ? '#d4edda' : '#fff3cd';
  return `<span class="status-badge" style="background: ${color}">${statusText[status] || status}</span>`;
}

function getActionButtons(booking) {
  const buttons = [];
  
  // ปุ่มจัดการสถานะการจอง
  if (booking.status === 'pending') {
    buttons.push(`<button class="action-btn btn-confirm" onclick="updateBookingStatus('${booking.id}', 'confirmed')">✅ ยืนยัน</button>`);
    buttons.push(`<button class="action-btn btn-cancel" onclick="updateBookingStatus('${booking.id}', 'cancelled')">❌ ยกเลิก</button>`);
  }
  
  if (booking.status === 'confirmed') {
    buttons.push(`<button class="action-btn btn-checkin" onclick="updateBookingStatus('${booking.id}', 'checked_in')">🔑 เช็คอิน</button>`);
    buttons.push(`<button class="action-btn btn-cancel" onclick="updateBookingStatus('${booking.id}', 'cancelled')">❌ ยกเลิก</button>`);
  }
  
  if (booking.status === 'checked_in') {
    buttons.push(`<button class="action-btn btn-checkout" onclick="updateBookingStatus('${booking.id}', 'checked_out')">🚪 เช็คเอาท์</button>`);
  }
  
  // เพิ่มขึ้นบรรทัดใหม่
  if (buttons.length > 0) {
    buttons.push('<br style="margin: 0.5rem 0;">');
  }
  
  // ปุ่มจัดการการชำระเงิน
  if (booking.payment_status === 'unpaid' && booking.status !== 'cancelled') {
    buttons.push(`<button class="action-btn" style="background: #28a745; color: white;" onclick="updatePaymentStatus('${booking.id}', 'paid')">💰 ชำระแล้ว</button>`);
  }
  
  if (booking.payment_status === 'paid') {
    buttons.push(`<button class="action-btn" style="background: #ffc107; color: #333;" onclick="updatePaymentStatus('${booking.id}', 'refunded')">💸 คืนเงิน</button>`);
  }
  
  return buttons.join('');
}

// เพิ่ม function ใหม่สำหรับอัพเดทสถานะการชำระเงิน
async function updatePaymentStatus(bookingId, newStatus) {
  const statusText = {
    paid: 'บันทึกว่าชำระเงินแล้ว',
    refunded: 'คืนเงิน'
  };

  if (!confirm(`ต้องการ${statusText[newStatus]}หรือไม่?`)) {
    return;
  }

  try {
    await fetchAPI(`/bookings/${bookingId}/payment`, {
      method: 'PATCH',
      body: JSON.stringify({ payment_status: newStatus })
    });

    alert('✅ อัพเดทสถานะการชำระเงินสำเร็จ');
    loadBookings();

  } catch (error) {
    alert('❌ เกิดข้อผิดพลาด: ' + error.message);
  }
}

async function updateBookingStatus(bookingId, newStatus) {
  const statusText = {
    confirmed: 'ยืนยัน',
    checked_in: 'เช็คอิน',
    checked_out: 'เช็คเอาท์',
    cancelled: 'ยกเลิก'
  };

  if (!confirm(`ต้องการ${statusText[newStatus]}การจองนี้หรือไม่?`)) {
    return;
  }

  try {
    await fetchAPI(`/bookings/${bookingId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus })
    });

    alert('✅ อัพเดทสถานะสำเร็จ');
    loadBookings();

  } catch (error) {
    alert('❌ เกิดข้อผิดพลาด: ' + error.message);
  }
}

// ==================== ROOMS ====================
let allRooms = [];

async function loadRooms() {
  const loading = document.getElementById('loading');
  const error = document.getElementById('error');
  const grid = document.getElementById('roomsGrid');

  try {
    loading.style.display = 'block';
    error.style.display = 'none';
    grid.innerHTML = '';

    const response = await fetchAPI('/rooms');
    allRooms = response.data;

    loading.style.display = 'none';
    displayRooms(allRooms);

  } catch (err) {
    loading.style.display = 'none';
    error.style.display = 'block';
    error.textContent = '❌ เกิดข้อผิดพลาด: ' + err.message;
  }
}

function filterRooms() {
  const status = document.getElementById('statusFilter').value;
  
  if (!status) {
    displayRooms(allRooms);
  } else {
    const filtered = allRooms.filter(r => r.status === status);
    displayRooms(filtered);
  }
}

function displayRooms(rooms) {
  const grid = document.getElementById('roomsGrid');

  if (rooms.length === 0) {
    grid.innerHTML = '<p class="empty-state">ไม่พบห้องพัก</p>';
    return;
  }

  grid.innerHTML = rooms.map(room => `
    <div class="admin-room-card">
      <h3 style="color: #667eea; margin-bottom: 0.5rem;">ห้อง ${room.room_number}</h3>
      <p><strong>${room.room_types?.name || '-'}</strong></p>
      <p>ชั้น ${room.floor}</p>
      <p>${formatPrice(room.room_types?.base_price || 0)}/คืน</p>
      <span class="room-status status-${room.status}">
        ${room.status === 'available' ? '✅ ว่าง' : room.status === 'occupied' ? '🔴 มีผู้เข้าพัก' : '🔧 ซ่อมบำรุง'}
      </span>
      ${room.notes ? `<p style="margin-top: 0.5rem; font-size: 0.9rem; color: #666;">📝 ${room.notes}</p>` : ''}
    </div>
  `).join('');
}

function generateReceiptHTML(booking) {
  return (
    '<!DOCTYPE html>' +
    '<html>' +
    '<head>' +
    '<meta charset="UTF-8">' +
    '<title>ใบเสร็จ - ' + booking.booking_number + '</title>' +
    '<style>' +
    'body { font-family: Sarabun, sans-serif; padding: 20mm; }' +
    '.header { text-align:center; margin-bottom:20px; border-bottom:2px solid #333; padding-bottom:10px; }' +
    '.info-row { display:flex; justify-content:space-between; margin:10px 0; }' +
    '.total { font-size:1.5rem; font-weight:bold; text-align:right; margin-top:20px; border-top:2px solid #333; padding-top:10px; }' +
    '</style>' +
    '</head>' +
    '<body>' +

    '<div class="header">' +
    '<h1>🏨 โรงแรม</h1>' +
    '<p>ใบเสร็จรับเงิน</p>' +
    '</div>' +

    '<div class="info-row"><strong>เลขที่จอง:</strong>' + booking.booking_number + '</div>' +
    '<div class="info-row"><strong>ชื่อ:</strong>' + (booking.guest_name || '-') + '</div>' +
    '<div class="info-row"><strong>เบอร์:</strong>' + (booking.guest_phone || '-') + '</div>' +
    '<div class="info-row"><strong>ยอดรวม:</strong>' + formatPrice(booking.total_price) + '</div>' +

    '<div class="total">รวมทั้งสิ้น: ' + formatPrice(booking.total_price) + '</div>' +

    '</body>' +
    '</html>'
  );
}
