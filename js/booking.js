// Get booking data from sessionStorage
const bookingData = JSON.parse(sessionStorage.getItem('bookingData'));

document.addEventListener('DOMContentLoaded', function() {
  if (!bookingData) {
    alert('ไม่พบข้อมูลการจอง กรุณาเลือกห้องใหม่');
    window.location.href = 'rooms.html';
    return;
  }

  displayBookingSummary();
  setupForm();
});

function displayBookingSummary() {
  const checkIn = new Date(bookingData.check_in);
  const checkOut = new Date(bookingData.check_out);
  const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
  const totalPrice = bookingData.price * nights;

  const summary = `
    <div style="display: grid; gap: 1rem;">
      <div>
        <strong>ห้อง:</strong> ${bookingData.room_name}
      </div>
      <div>
        <strong>วันเช็คอิน:</strong> ${formatDate(bookingData.check_in)}
      </div>
      <div>
        <strong>วันเช็คเอาท์:</strong> ${formatDate(bookingData.check_out)}
      </div>
      <div>
        <strong>จำนวนคืน:</strong> ${nights} คืน
      </div>
      <div>
        <strong>ราคาต่อคืน:</strong> ${formatPrice(bookingData.price)}
      </div>
      <div style="font-size: 1.3rem; color: #667eea; padding-top: 1rem; border-top: 2px solid #e0e0e0;">
        <strong>ราคารวม:</strong> ${formatPrice(totalPrice)}
      </div>
    </div>
  `;

  document.getElementById('bookingSummary').innerHTML = summary;
}

function setupForm() {
  // Pre-fill guests number
  if (bookingData.guests) {
    document.getElementById('numGuests').value = bookingData.guests;
  }

  // Handle form submission
  document.getElementById('bookingForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    await submitBooking();
  });
}

async function submitBooking() {
  const submitBtn = document.getElementById('submitBtn');
  const errorDiv = document.getElementById('error');
  const successDiv = document.getElementById('success');

  // Get form data
  const formData = {
    room_id: bookingData.room_id,
    check_in_date: bookingData.check_in,
    check_out_date: bookingData.check_out,
    num_guests: parseInt(document.getElementById('numGuests').value),
    guest_name: document.getElementById('guestName').value,
    guest_phone: document.getElementById('guestPhone').value,
    guest_email: document.getElementById('guestEmail').value,
    special_requests: document.getElementById('specialRequests').value || null
  };

  try {
    // Disable button
    submitBtn.disabled = true;
    submitBtn.textContent = 'กำลังจอง...';
    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';

    // Submit booking
    const response = await fetchAPI('/bookings', {
      method: 'POST',
      body: JSON.stringify(formData)
    });

    if (response.success) {
      successDiv.style.display = 'block';
      successDiv.innerHTML = `
        <h3>✅ จองห้องสำเร็จ!</h3>
        <p>เลขที่การจอง: <strong>${response.data.booking_number}</strong></p>
        <p>ราคารวม: <strong>${formatPrice(response.data.total_price)}</strong></p>
        <p>กรุณาชำระเงินภายใน 24 ชั่วโมง</p>
        <p style="margin-top: 1rem;">
          <strong>ติดต่อ:</strong><br>
          เบอร์โทร: 0xx-xxx-xxxx<br>
          อีเมล: hotel@example.com
        </p>
      `;

      // Clear form
      document.getElementById('bookingForm').reset();
      sessionStorage.removeItem('bookingData');

      // Scroll to success message
      successDiv.scrollIntoView({ behavior: 'smooth' });

      // Redirect after 5 seconds
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 5000);
    }

  } catch (error) {
    errorDiv.style.display = 'block';
    errorDiv.textContent = '❌ เกิดข้อผิดพลาด: ' + error.message;
    submitBtn.disabled = false;
    submitBtn.textContent = 'ยืนยันการจอง';
  }
}