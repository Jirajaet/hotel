/**
 * The Oke Hotel - Booking Page
 * เชื่อมต่อกับ Backend API
 */

let selectedRoom = null;
let allRooms = [];

document.addEventListener('DOMContentLoaded', function() {
    initPage();
    initForm();
    initSummaryUpdates();
});

/**
 * Initialize Page
 */
async function initPage() {
    // Set minimum dates
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('checkInDate').setAttribute('min', today);
    document.getElementById('checkOutDate').setAttribute('min', today);
    
    // Get URL parameters
    const params = new URLSearchParams(window.location.search);
    const roomId = params.get('roomId');
    const checkIn = params.get('checkIn');
    const checkOut = params.get('checkOut');
    
    // Set dates from URL
    if (checkIn) document.getElementById('checkInDate').value = checkIn;
    if (checkOut) document.getElementById('checkOutDate').value = checkOut;
    
    // Load rooms from API
    await loadAvailableRooms();
    
    // Pre-select room if specified
    if (roomId) {
        setTimeout(() => {
            const roomSelect = document.getElementById('roomSelect');
            roomSelect.value = roomId;
            roomSelect.dispatchEvent(new Event('change'));
        }, 100);
    }
}

/**
 * Load Available Rooms from API
 */
async function loadAvailableRooms() {
    const roomSelect = document.getElementById('roomSelect');
    roomSelect.innerHTML = '<option value="">กำลังโหลด...</option>';
    
    try {
        // Fetch all available rooms
        allRooms = await getAllRooms();
        allRooms = allRooms.filter(room => room.status === 'available');
        
        roomSelect.innerHTML = '<option value="">-- เลือกห้อง --</option>';
        
        // Group by room type
        const grouped = {};
        allRooms.forEach(room => {
            const typeName = room.room_types?.name || 'อื่นๆ';
            if (!grouped[typeName]) {
                grouped[typeName] = {
                    price: room.room_types?.base_price || 0,
                    rooms: []
                };
            }
            grouped[typeName].rooms.push(room);
        });
        
        // Create optgroups
        Object.keys(grouped).forEach(typeName => {
            const group = grouped[typeName];
            const optgroup = document.createElement('optgroup');
            optgroup.label = `${typeName} (${formatPrice(group.price)}/คืน)`;
            
            group.rooms.forEach(room => {
                const option = document.createElement('option');
                option.value = room.id;
                option.textContent = `ห้อง ${room.room_number} - ${typeName}`;
                option.dataset.room = JSON.stringify(room);
                optgroup.appendChild(option);
            });
            
            roomSelect.appendChild(optgroup);
        });
        
    } catch (error) {
        console.error('Error loading rooms:', error);
        roomSelect.innerHTML = '<option value="">เกิดข้อผิดพลาด</option>';
    }
}

/**
 * Initialize Form
 */
function initForm() {
    const form = document.getElementById('bookingForm');
    const checkInInput = document.getElementById('checkInDate');
    const checkOutInput = document.getElementById('checkOutDate');
    
    // Date validation
    checkInInput.addEventListener('change', function() {
        const checkInDate = new Date(this.value);
        checkInDate.setDate(checkInDate.getDate() + 1);
        checkOutInput.setAttribute('min', checkInDate.toISOString().split('T')[0]);
        
        if (new Date(checkOutInput.value) <= new Date(this.value)) {
            checkOutInput.value = checkInDate.toISOString().split('T')[0];
        }
        updateSummary();
    });
    
    checkOutInput.addEventListener('change', updateSummary);
    
    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        await submitBooking();
    });
}

/**
 * Initialize Summary Updates
 */
function initSummaryUpdates() {
    const roomSelect = document.getElementById('roomSelect');
    const guestsSelect = document.getElementById('guests');
    
    roomSelect.addEventListener('change', function() {
        const selectedOption = this.options[this.selectedIndex];
        if (selectedOption.dataset.room) {
            selectedRoom = JSON.parse(selectedOption.dataset.room);
        } else {
            selectedRoom = null;
        }
        updateSummary();
    });
    
    guestsSelect.addEventListener('change', updateSummary);
    document.getElementById('checkInDate').addEventListener('change', updateSummary);
    document.getElementById('checkOutDate').addEventListener('change', updateSummary);
}

/**
 * Update Booking Summary
 */
function updateSummary() {
    const checkIn = document.getElementById('checkInDate').value;
    const checkOut = document.getElementById('checkOutDate').value;
    const guests = document.getElementById('guests').value;
    
    // Update room info
    if (selectedRoom) {
        const roomType = selectedRoom.room_types || {};
        const price = roomType.base_price || 0;
        
        document.getElementById('summaryRoomName').textContent = 
            `ห้อง ${selectedRoom.room_number} - ${roomType.name || 'Standard'}`;
        document.getElementById('summaryRoomType').textContent = roomType.name || '-';
        document.getElementById('summaryPricePerNight').textContent = formatPrice(price);
        
        // Update icon
        const roomImage = document.querySelector('.summary-room-image span');
        if (roomImage) {
            roomImage.textContent = roomType.name?.toLowerCase().includes('suite') ? '👑' : '🛏️';
        }
    } else {
        document.getElementById('summaryRoomName').textContent = 'กรุณาเลือกห้อง';
        document.getElementById('summaryRoomType').textContent = '-';
        document.getElementById('summaryPricePerNight').textContent = '฿0';
    }
    
    // Update dates
    document.getElementById('summaryCheckIn').textContent = checkIn ? formatDate(checkIn) : '-';
    document.getElementById('summaryCheckOut').textContent = checkOut ? formatDate(checkOut) : '-';
    
    // Update nights and total
    if (checkIn && checkOut && selectedRoom) {
        const nights = calculateNights(checkIn, checkOut);
        const price = selectedRoom.room_types?.base_price || 0;
        const total = nights * price;
        
        document.getElementById('summaryNights').textContent = `${nights} คืน`;
        document.getElementById('summaryTotal').textContent = formatPrice(total);
    } else {
        document.getElementById('summaryNights').textContent = '0 คืน';
        document.getElementById('summaryTotal').textContent = '฿0';
    }
    
    // Update guests
    document.getElementById('summaryGuests').textContent = `${guests} คน`;
}

/**
 * Submit Booking to API
 */
async function submitBooking() {
    // Validate
    if (!selectedRoom) {
        alert('กรุณาเลือกห้องพัก');
        return;
    }
    
    const checkIn = document.getElementById('checkInDate').value;
    const checkOut = document.getElementById('checkOutDate').value;
    
    if (!checkIn || !checkOut) {
        alert('กรุณาเลือกวันเช็คอินและเช็คเอาท์');
        return;
    }
    
    if (new Date(checkOut) <= new Date(checkIn)) {
        alert('วันเช็คเอาท์ต้องมากกว่าวันเช็คอิน');
        return;
    }
    
    // Get form data
    const form = document.getElementById('bookingForm');
    const formData = new FormData(form);
    
    // Prepare booking data for API
    const bookingData = {
        room_id: selectedRoom.id,
        check_in_date: checkIn,
        check_out_date: checkOut,
        num_guests: parseInt(formData.get('guests')),
        guest_name: `${formData.get('firstName')} ${formData.get('lastName')}`,
        guest_phone: formData.get('phone'),
        guest_email: formData.get('email'),
        special_requests: formData.get('specialRequest') || ''
    };
    
    // Show loading
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'กำลังดำเนินการ...';
    submitBtn.disabled = true;
    
    try {
        // Call API
        const result = await createBooking(bookingData);
        
        if (result.success) {
            // Store booking data for confirmation page
            const confirmationData = {
                ...result.data,
                payment_method: formData.get('paymentMethod'),
                room_type_name: selectedRoom.room_types?.name || 'Standard'
            };
            sessionStorage.setItem('currentBooking', JSON.stringify(confirmationData));
            
            // Redirect to confirmation
            window.location.href = 'confirmation.html';
        } else {
            alert('เกิดข้อผิดพลาด: ' + result.error);
        }
        
    } catch (error) {
        console.error('Booking error:', error);
        alert('เกิดข้อผิดพลาดในการจอง กรุณาลองใหม่อีกครั้ง');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}