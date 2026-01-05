/**
 * The Oke Hotel - Customer Configuration
 * เชื่อมต่อกับ Backend API
 */

// ==========================================
// API Configuration
// ==========================================
const API_BASE_URL = 'http://localhost:3000/api';

// ==========================================
// Hotel Information
// ==========================================
const HOTEL_CONFIG = {
    name: 'The Oke Hotel',
    phone: '02-123-4567',
    email: 'info@theoke.com',
    address: '123 ถนนสุขใจ, กรุงเทพฯ',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    bankAccount: {
        bank: 'ธนาคารกสิกรไทย',
        accountNumber: '123-4-56789-0',
        accountName: 'บริษัท เดอะ โอเค จำกัด'
    },
    promptPay: '0812345678'
};

// ==========================================
// Payment Methods
// ==========================================
const PAYMENT_METHODS = {
    transfer: { name: 'โอนเงินผ่านธนาคาร', icon: '🏦' },
    promptpay: { name: 'พร้อมเพย์ (PromptPay)', icon: '📱' },
    counter: { name: 'ชำระที่โรงแรม', icon: '🏨' }
};

// ==========================================
// Booking Status
// ==========================================
const BOOKING_STATUS = {
    pending: { name: 'รอยืนยัน', color: '#f59e0b', class: 'pending' },
    confirmed: { name: 'ยืนยันแล้ว', color: '#10b981', class: 'confirmed' },
    checked_in: { name: 'เช็คอินแล้ว', color: '#3b82f6', class: 'confirmed' },
    checked_out: { name: 'เช็คเอาท์แล้ว', color: '#6b7280', class: 'confirmed' },
    cancelled: { name: 'ยกเลิกแล้ว', color: '#ef4444', class: 'cancelled' }
};

// ==========================================
// API Functions - Rooms
// ==========================================

// ดึงห้องทั้งหมด
async function getAllRooms() {
    try {
        const response = await fetch(`${API_BASE_URL}/rooms`);
        const result = await response.json();
        if (result.success) {
            return result.data;
        }
        throw new Error(result.error);
    } catch (error) {
        console.error('Error fetching rooms:', error);
        return [];
    }
}

// ดึงห้องว่างตามวันที่
async function getAvailableRooms(checkIn, checkOut) {
    try {
        const response = await fetch(
            `${API_BASE_URL}/rooms/available?check_in=${checkIn}&check_out=${checkOut}`
        );
        const result = await response.json();
        if (result.success) {
            return result.data;
        }
        throw new Error(result.error);
    } catch (error) {
        console.error('Error fetching available rooms:', error);
        return [];
    }
}

// ดึงประเภทห้อง
async function getRoomTypes() {
    try {
        const response = await fetch(`${API_BASE_URL}/rooms/types`);
        const result = await response.json();
        if (result.success) {
            return result.data;
        }
        throw new Error(result.error);
    } catch (error) {
        console.error('Error fetching room types:', error);
        return [];
    }
}

// ==========================================
// API Functions - Bookings
// ==========================================

// สร้างการจองใหม่
async function createBooking(bookingData) {
    try {
        const response = await fetch(`${API_BASE_URL}/bookings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookingData)
        });
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error creating booking:', error);
        return { success: false, error: error.message };
    }
}

// ค้นหาการจอง (ด้วยชื่อ, เบอร์โทร, หรือเลขที่จอง)
async function searchBooking(query) {
    try {
        const response = await fetch(
            `${API_BASE_URL}/bookings/search?query=${encodeURIComponent(query)}`
        );
        const result = await response.json();
        if (result.success) {
            return result.data;
        }
        throw new Error(result.error);
    } catch (error) {
        console.error('Error searching booking:', error);
        return [];
    }
}

// ดึงการจองตาม ID
async function getBookingById(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/bookings/${id}`);
        const result = await response.json();
        if (result.success) {
            return result.data;
        }
        throw new Error(result.error);
    } catch (error) {
        console.error('Error fetching booking:', error);
        return null;
    }
}

// ==========================================
// Utility Functions
// ==========================================

// Format ราคา
function formatPrice(price) {
    return new Intl.NumberFormat('th-TH', {
        style: 'currency',
        currency: 'THB',
        minimumFractionDigits: 0
    }).format(price);
}

// Format วันที่
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Format วันที่แบบสั้น
function formatDateShort(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

// คำนวณจำนวนคืน
function calculateNights(checkIn, checkOut) {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

// ตั้งค่าวันที่ขั้นต่ำ
function setMinDate(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
        const today = new Date().toISOString().split('T')[0];
        input.setAttribute('min', today);
    }
}