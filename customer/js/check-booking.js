/**
 * The Oke Hotel - Check Booking Page
 * เชื่อมต่อกับ Backend API
 */

document.addEventListener('DOMContentLoaded', function() {
    initForm();
    checkUrlParams();
});

/**
 * Initialize Form
 */
function initForm() {
    const form = document.getElementById('checkForm');
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        await searchBookingHandler();
    });
}

/**
 * Check URL Parameters
 */
async function checkUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const bookingId = params.get('id');
    const bookingNumber = params.get('number');
    
    if (bookingNumber) {
        document.getElementById('searchBookingId').value = bookingNumber;
        await searchBookingHandler();
    }
}

/**
 * Search Booking Handler
 */
async function searchBookingHandler() {
    const bookingId = document.getElementById('searchBookingId').value.trim();
    const email = document.getElementById('searchEmail').value.trim();
    
    if (!bookingId && !email) {
        alert('กรุณากรอกหมายเลขการจองหรืออีเมล');
        return;
    }
    
    // Show loading
    const submitBtn = document.querySelector('#checkForm button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'กำลังค้นหา...';
    submitBtn.disabled = true;
    
    try {
        // Search using API
        const query = bookingId || email;
        const results = await searchBooking(query);
        
        if (results && results.length > 0) {
            // Show the most recent booking
            const booking = results.sort((a, b) => 
                new Date(b.created_at) - new Date(a.created_at)
            )[0];
            displayBookingResult(booking);
        } else {
            showNoResult();
        }
        
    } catch (error) {
        console.error('Search error:', error);
        alert('เกิดข้อผิดพลาดในการค้นหา');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

/**
 * Display Booking Result
 */
function displayBookingResult(booking) {
    const resultDiv = document.getElementById('bookingResult');
    const noResultDiv = document.getElementById('noResult');
    
    noResultDiv.classList.add('hidden');
    resultDiv.classList.remove('hidden');
    
    // Status badge
    const statusInfo = BOOKING_STATUS[booking.status] || BOOKING_STATUS.pending;
    const statusBadge = document.getElementById('bookingStatus');
    statusBadge.textContent = statusInfo.name;
    statusBadge.className = `booking-status ${statusInfo.class}`;
    
    // Booking info
    document.getElementById('resultBookingId').textContent = booking.booking_number;
    document.getElementById('resultBookingDate').textContent = formatDate(booking.created_at);
    
    // Guest info
    document.getElementById('resultGuestName').textContent = booking.guest_name || '-';
    document.getElementById('resultEmail').textContent = booking.guest_email || '-';
    document.getElementById('resultPhone').textContent = booking.guest_phone || '-';
    
    // Room info
    const roomNumber = booking.rooms?.room_number || '-';
    const roomType = booking.rooms?.room_types?.name || '-';
    
    document.getElementById('resultRoom').textContent = `ห้อง ${roomNumber}`;
    document.getElementById('resultRoomType').textContent = roomType;
    document.getElementById('resultCheckIn').textContent = formatDate(booking.check_in_date);
    document.getElementById('resultCheckOut').textContent = formatDate(booking.check_out_date);
    document.getElementById('resultNights').textContent = `${booking.total_nights} คืน`;
    document.getElementById('resultGuests').textContent = `${booking.num_guests} คน`;
    
    // Payment info
    document.getElementById('resultPayment').textContent = 
        PAYMENT_METHODS[booking.payment_method]?.name || 'ชำระที่โรงแรม';
    document.getElementById('resultTotal').textContent = formatPrice(booking.total_price);
    
    // Payment status
    const paymentStatusText = booking.payment_status === 'paid' ? 'ชำระแล้ว' : 'รอชำระเงิน';
    const paymentStatusClass = booking.payment_status === 'paid' ? 'color: #10b981;' : 'color: #f59e0b;';
    document.getElementById('resultPaymentStatus').innerHTML = 
        `<span style="${paymentStatusClass}">${paymentStatusText}</span>`;
    
    // Cancel button
    const cancelBtn = document.getElementById('cancelBtn');
    if (['cancelled', 'checked_in', 'checked_out'].includes(booking.status)) {
        cancelBtn.style.display = 'none';
    } else {
        cancelBtn.style.display = 'inline-flex';
        cancelBtn.onclick = function() {
            cancelBooking(booking.id);
        };
    }
    
    // Scroll to result
    resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Show No Result
 */
function showNoResult() {
    const resultDiv = document.getElementById('bookingResult');
    const noResultDiv = document.getElementById('noResult');
    
    resultDiv.classList.add('hidden');
    noResultDiv.classList.remove('hidden');
}

/**
 * Cancel Booking (API call would be needed)
 */
async function cancelBooking(bookingId) {
    if (!confirm('คุณต้องการยกเลิกการจองนี้หรือไม่?\n\nหมายเหตุ: การยกเลิกจะไม่สามารถกู้คืนได้')) {
        return;
    }
    
    try {
        // Call API to cancel
        const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'cancelled' })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert('ยกเลิกการจองเรียบร้อยแล้ว');
            displayBookingResult(result.data);
        } else {
            alert('เกิดข้อผิดพลาด: ' + result.error);
        }
        
    } catch (error) {
        console.error('Cancel error:', error);
        alert('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    }
}