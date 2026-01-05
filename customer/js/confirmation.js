/**
 * The Oke Hotel - Confirmation Page
 * แสดงผลการจองสำเร็จ
 */

document.addEventListener('DOMContentLoaded', function() {
    loadBookingDetails();
});

/**
 * Load Booking Details
 */
function loadBookingDetails() {
    const booking = JSON.parse(sessionStorage.getItem('currentBooking'));
    
    if (!booking) {
        // Show error state
        document.getElementById('confirmationCard').classList.add('hidden');
        document.getElementById('errorCard').classList.remove('hidden');
        return;
    }
    
    // Display booking info
    document.getElementById('bookingId').textContent = booking.booking_number;
    document.getElementById('confirmName').textContent = booking.guest_name || '-';
    document.getElementById('confirmRoom').textContent = `ห้อง ${booking.rooms?.room_number || '-'}`;
    document.getElementById('confirmType').textContent = booking.room_type_name || booking.rooms?.room_types?.name || '-';
    document.getElementById('confirmCheckIn').textContent = formatDate(booking.check_in_date);
    document.getElementById('confirmCheckOut').textContent = formatDate(booking.check_out_date);
    document.getElementById('confirmNights').textContent = `${booking.total_nights} คืน`;
    document.getElementById('confirmGuests').textContent = `${booking.num_guests} คน`;
    document.getElementById('confirmTotal').textContent = formatPrice(booking.total_price);
    
    // Payment method
    const paymentMethod = booking.payment_method || 'counter';
    document.getElementById('confirmPayment').textContent = 
        PAYMENT_METHODS[paymentMethod]?.name || 'ชำระที่โรงแรม';
    
    // Show payment instructions
    showPaymentInstructions(booking, paymentMethod);
    
    // Clear session storage after displaying
    // sessionStorage.removeItem('currentBooking');
}

/**
 * Show Payment Instructions
 */
function showPaymentInstructions(booking, paymentMethod) {
    const instructionContent = document.getElementById('instructionContent');
    const total = formatPrice(booking.total_price);
    
    let html = '';
    
    switch (paymentMethod) {
        case 'transfer':
            html = `
                <p>กรุณาโอนเงินจำนวน <strong>${total}</strong> มายังบัญชีด้านล่าง:</p>
                <div class="bank-info">
                    <p><strong>🏦 ${HOTEL_CONFIG.bankAccount.bank}</strong></p>
                    <p>เลขบัญชี: <strong>${HOTEL_CONFIG.bankAccount.accountNumber}</strong></p>
                    <p>ชื่อบัญชี: <strong>${HOTEL_CONFIG.bankAccount.accountName}</strong></p>
                </div>
                <p style="margin-top: 1rem;">📸 หลังโอนเงินแล้ว กรุณาส่งหลักฐานการโอนมาที่:</p>
                <p>📧 Email: <strong>${HOTEL_CONFIG.email}</strong></p>
                <p>📞 หรือติดต่อ: <strong>${HOTEL_CONFIG.phone}</strong></p>
                <p style="margin-top: 1rem; color: #ef4444;">⚠️ กรุณาชำระเงินภายใน 24 ชั่วโมง</p>
            `;
            break;
            
        case 'promptpay':
            html = `
                <p>กรุณาโอนเงินจำนวน <strong>${total}</strong> ผ่านพร้อมเพย์:</p>
                <div class="bank-info">
                    <p><strong>📱 หมายเลขพร้อมเพย์</strong></p>
                    <p style="font-size: 1.5rem; color: #667eea;"><strong>${HOTEL_CONFIG.promptPay}</strong></p>
                    <p>ชื่อ: <strong>${HOTEL_CONFIG.bankAccount.accountName}</strong></p>
                </div>
                <p style="margin-top: 1rem;">📸 หลังโอนเงินแล้ว กรุณาส่งหลักฐานการโอนมาที่:</p>
                <p>📧 Email: <strong>${HOTEL_CONFIG.email}</strong></p>
                <p style="margin-top: 1rem; color: #ef4444;">⚠️ กรุณาชำระเงินภายใน 24 ชั่วโมง</p>
            `;
            break;
            
        case 'counter':
        default:
            html = `
                <p>✅ การจองของคุณได้รับการบันทึกแล้ว</p>
                <div class="bank-info">
                    <p><strong>💵 ชำระเงินที่โรงแรม</strong></p>
                    <p>ยอดที่ต้องชำระ: <strong style="color: #667eea; font-size: 1.25rem;">${total}</strong></p>
                </div>
                <p style="margin-top: 1rem;">📍 <strong>ที่อยู่โรงแรม:</strong></p>
                <p>${HOTEL_CONFIG.address}</p>
                <p style="margin-top: 1rem;">⏰ <strong>เวลาเช็คอิน:</strong> ${HOTEL_CONFIG.checkInTime} น. เป็นต้นไป</p>
                <p style="margin-top: 1rem; color: #f59e0b;">💡 กรุณานำบัตรประชาชนมาแสดงเมื่อเช็คอิน</p>
            `;
            break;
    }
    
    instructionContent.innerHTML = html;
}