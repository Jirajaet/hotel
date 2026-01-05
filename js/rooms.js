// Get URL parameters
const urlParams = new URLSearchParams(window.location.search);
const checkIn = urlParams.get('check_in');
const checkOut = urlParams.get('check_out');
const guests = urlParams.get('guests');

// Load rooms when page loads
document.addEventListener('DOMContentLoaded', async function() {
  await loadRooms();
});

async function loadRooms() {
  const loading = document.getElementById('loading');
  const error = document.getElementById('error');
  const roomsGrid = document.getElementById('roomsGrid');
  const searchInfo = document.getElementById('searchInfo');

  try {
    loading.style.display = 'block';
    error.style.display = 'none';
    roomsGrid.innerHTML = '';

    let endpoint = '/rooms';
    
    // If search params exist, search for available rooms
    if (checkIn && checkOut) {
      endpoint = `/rooms/available?check_in=${checkIn}&check_out=${checkOut}`;
      
      // Show search info
      searchInfo.innerHTML = `
        <div class="search-form" style="margin-bottom: 2rem;">
          <h3>🔍 ผลการค้นหา</h3>
          <p>วันเช็คอิน: <strong>${formatDate(checkIn)}</strong></p>
          <p>วันเช็คเอาท์: <strong>${formatDate(checkOut)}</strong></p>
          <p>จำนวนผู้เข้าพัก: <strong>${guests} คน</strong></p>
          <a href="rooms.html" class="btn" style="margin-top: 1rem; display: inline-block;">ดูห้องทั้งหมด</a>
        </div>
      `;
    }

    const response = await fetchAPI(endpoint);
    
    loading.style.display = 'none';

    if (!response.success || response.data.length === 0) {
      roomsGrid.innerHTML = `
        <div class="empty-state">
          <h3>😔 ไม่พบห้องว่าง</h3>
          <p>ขออภัย ไม่มีห้องว่างในช่วงเวลาที่เลือก</p>
          <a href="index.html" class="btn" style="margin-top: 1rem;">ค้นหาวันอื่น</a>
        </div>
      `;
      return;
    }

    // Display rooms
    response.data.forEach(room => {
      const roomCard = createRoomCard(room);
      roomsGrid.innerHTML += roomCard;
    });

  } catch (err) {
    loading.style.display = 'none';
    error.style.display = 'block';
    error.textContent = '❌ เกิดข้อผิดพลาด: ' + err.message;
  }
}

function createRoomCard(room) {
  const roomType = room.room_types;
  const amenities = roomType.amenities || [];
  
  return `
    <div class="room-card">
      <div class="room-image">🛏️</div>
      <div class="room-details">
        <h3>${roomType.name}</h3>
        <div class="room-number">ห้อง ${room.room_number} (ชั้น ${room.floor})</div>
        <p>${roomType.description || ''}</p>
        
        <div class="room-info">
          <div class="info-item">👥 รับได้ ${roomType.max_guests} คน</div>
          <div class="info-item">📍 ชั้น ${room.floor}</div>
        </div>

        ${amenities.length > 0 ? `
          <div class="amenities">
            ${amenities.map(amenity => `<span class="amenity">${amenity}</span>`).join('')}
          </div>
        ` : ''}

        <div class="price">${formatPrice(roomType.base_price)}<span style="font-size: 0.8rem; color: #666;">/คืน</span></div>
        
        <button class="btn" onclick="bookRoom('${room.id}', '${roomType.name}', ${roomType.base_price})">
          จองห้องนี้
        </button>
      </div>
    </div>
  `;
}

function bookRoom(roomId, roomName, price) {
  // Save booking data to sessionStorage
  const bookingData = {
    room_id: roomId,
    room_name: roomName,
    price: price,
    check_in: checkIn,
    check_out: checkOut,
    guests: guests
  };
  
  sessionStorage.setItem('bookingData', JSON.stringify(bookingData));
  
  // Redirect to booking page
  window.location.href = 'booking.html';
}