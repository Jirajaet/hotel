/**
 * The Oke Hotel - Rooms Page
 * เชื่อมต่อกับ Backend API
 */

let allRooms = [];
let roomTypes = [];

document.addEventListener('DOMContentLoaded', function() {
    initPage();
    initFilterForm();
});

/**
 * Initialize Page
 */
async function initPage() {
    // Set minimum dates
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('filterCheckIn').setAttribute('min', today);
    document.getElementById('filterCheckOut').setAttribute('min', today);
    
    // Get URL parameters
    const params = new URLSearchParams(window.location.search);
    const checkIn = params.get('checkIn');
    const checkOut = params.get('checkOut');
    const guests = params.get('guests');
    const type = params.get('type');
    
    // Set filter values from URL
    if (checkIn) document.getElementById('filterCheckIn').value = checkIn;
    if (checkOut) document.getElementById('filterCheckOut').value = checkOut;
    if (guests) document.getElementById('filterGuests').value = guests;
    if (type) document.getElementById('filterType').value = type;
    
    // Load room types for filter dropdown
    roomTypes = await getRoomTypes();
    populateRoomTypeFilter();
    
    // Load rooms
    await loadRooms();
}

/**
 * Populate Room Type Filter
 */
function populateRoomTypeFilter() {
    const filterType = document.getElementById('filterType');
    filterType.innerHTML = '<option value="">ทั้งหมด</option>';
    
    roomTypes.forEach(type => {
        const option = document.createElement('option');
        option.value = type.id;
        option.textContent = type.name;
        filterType.appendChild(option);
    });
}

/**
 * Initialize Filter Form
 */
function initFilterForm() {
    const filterForm = document.getElementById('filterForm');
    const checkInInput = document.getElementById('filterCheckIn');
    const checkOutInput = document.getElementById('filterCheckOut');
    
    if (filterForm) {
        filterForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await loadRooms();
        });
    }
    
    // Update checkout min when checkin changes
    if (checkInInput) {
        checkInInput.addEventListener('change', function() {
            const checkInDate = new Date(this.value);
            checkInDate.setDate(checkInDate.getDate() + 1);
            checkOutInput.setAttribute('min', checkInDate.toISOString().split('T')[0]);
        });
    }
}

/**
 * Load Rooms from API
 */
async function loadRooms() {
    const roomsGrid = document.getElementById('roomsGrid');
    const noResults = document.getElementById('noResults');
    
    // Show loading
    roomsGrid.innerHTML = '<div class="spinner"></div>';
    noResults.classList.add('hidden');
    
    // Get filter values
    const checkIn = document.getElementById('filterCheckIn').value;
    const checkOut = document.getElementById('filterCheckOut').value;
    const typeId = document.getElementById('filterType').value;
    const guests = document.getElementById('filterGuests').value;
    
    try {
        // Fetch rooms from API
        if (checkIn && checkOut) {
            allRooms = await getAvailableRooms(checkIn, checkOut);
        } else {
            allRooms = await getAllRooms();
            // Filter only available rooms
            allRooms = allRooms.filter(room => room.status === 'available');
        }
        
        // Filter by type
        let filteredRooms = [...allRooms];
        if (typeId) {
            filteredRooms = filteredRooms.filter(room => room.room_type_id == typeId);
        }
        
        // Filter by guests
        if (guests) {
            filteredRooms = filteredRooms.filter(room => 
                room.room_types && room.room_types.max_guests >= parseInt(guests)
            );
        }
        
        // Clear grid
        roomsGrid.innerHTML = '';
        
        // Show no results if empty
        if (filteredRooms.length === 0) {
            noResults.classList.remove('hidden');
            return;
        }
        
        // Render rooms
        filteredRooms.forEach((room, index) => {
            const roomCard = createRoomCard(room, checkIn, checkOut);
            roomCard.style.animationDelay = `${index * 0.1}s`;
            roomsGrid.appendChild(roomCard);
        });
        
    } catch (error) {
        console.error('Error loading rooms:', error);
        roomsGrid.innerHTML = '<p class="text-center">เกิดข้อผิดพลาดในการโหลดข้อมูล</p>';
    }
}

/**
 * Create Room Card
 */
function createRoomCard(room, checkIn, checkOut) {
    const card = document.createElement('div');
    card.className = 'room-card';
    
    const roomType = room.room_types || {};
    const price = roomType.base_price || 0;
    const maxGuests = roomType.max_guests || 2;
    const amenities = roomType.amenities || ['WiFi', 'TV'];
    const typeName = roomType.name || 'Standard';
    
    // Determine gradient class
    let gradientClass = '';
    if (typeName.toLowerCase().includes('deluxe')) gradientClass = 'deluxe';
    if (typeName.toLowerCase().includes('suite')) gradientClass = 'suite';
    
    // Badge
    let badge = '<div class="room-badge">ว่าง</div>';
    if (typeName.toLowerCase().includes('deluxe')) {
        badge = '<div class="room-badge premium">แนะนำ</div>';
    }
    if (typeName.toLowerCase().includes('suite')) {
        badge = '<div class="room-badge luxury">หรูหรา</div>';
    }
    
    // Amenities HTML (show first 3)
    const amenitiesArray = Array.isArray(amenities) ? amenities : [];
    const amenitiesHtml = amenitiesArray.slice(0, 3).map(amenity => `
        <span class="amenity">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            ${amenity}
        </span>
    `).join('');
    
    // Build booking URL
    let bookingUrl = `booking.html?roomId=${room.id}`;
    if (checkIn) bookingUrl += `&checkIn=${checkIn}`;
    if (checkOut) bookingUrl += `&checkOut=${checkOut}`;
    
    card.innerHTML = `
        <div class="room-image">
            <div class="room-placeholder ${gradientClass}">
                <span class="room-icon">${typeName.toLowerCase().includes('suite') ? '👑' : '🛏️'}</span>
            </div>
            ${badge}
        </div>
        <div class="room-info">
            <div class="room-header">
                <h3 class="room-name">${typeName}</h3>
                <span class="room-number">ห้อง ${room.room_number} (ชั้น ${room.floor || 1})</span>
            </div>
            <p class="room-desc">${roomType.description || 'ห้องพักสะอาด สะดวกสบาย'}</p>
            <div class="room-amenities">
                ${amenitiesHtml}
                <span class="amenity">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
                    </svg>
                    รับ ${maxGuests} คน
                </span>
            </div>
            <div class="room-footer">
                <div class="room-price">
                    <span class="price-amount">${formatPrice(price)}</span>
                    <span class="price-unit">/คืน</span>
                </div>
                <a href="${bookingUrl}" class="btn btn-primary">จองเลย</a>
            </div>
        </div>
    `;
    
    return card;
}

// Add styles
const style = document.createElement('style');
style.textContent = `
    .room-card {
        animation: fadeInUp 0.5s ease both;
    }
    @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    .room-header { margin-bottom: 0.5rem; }
    .room-number { font-size: 0.85rem; color: #6b7280; }
`;
document.head.appendChild(style);