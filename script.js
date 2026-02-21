// ===== MODAL & MULTI-STEP LOGIC =====
const modal = document.getElementById('bookingModal');
const progressBar = document.getElementById('modalProgress');
const title = document.getElementById('modalTitle');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const submitBtn = document.getElementById('submitBtn');

let currentStep = 1;
const totalSteps = 3;

function openModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
    resetForm();
}

function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Close modal if clicking outside
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

function changeStep(direction) {
    // Validate current step before moving forward
    if (direction === 1 && !validateStep(currentStep)) return;
    
    // Hide current
    document.getElementById(`step${currentStep}`).classList.remove('active');
    
    currentStep += direction;
    
    // Show new
    document.getElementById(`step${currentStep}`).classList.add('active');
    
    updateModalUI();
}

function updateModalUI() {
    // Progress Bar
    const progressPercentage = (currentStep / totalSteps) * 100;
    progressBar.style.width = `${progressPercentage}%`;
    
    // Title
    const titles = {
        1: "Basic Information",
        2: "Project Details",
        3: "Select a Time"
    };
    title.textContent = titles[currentStep];
    
    // Buttons
    if (currentStep === 1) {
        prevBtn.style.display = 'none';
        nextBtn.style.display = 'inline-block';
        submitBtn.style.display = 'none';
    } else if (currentStep === totalSteps) {
        prevBtn.style.display = 'inline-block';
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'inline-block';
        renderCalendar(); // Initialize calendar when reaching the step
    } else {
        prevBtn.style.display = 'inline-block';
        nextBtn.style.display = 'inline-block';
        submitBtn.style.display = 'none';
    }
}

function validateStep(step) {
    if (step === 1) {
        const name = document.getElementById('name').value;
        const service = document.getElementById('service').value;
        if (!name || !service) {
            alert('Please fill out Name and select a Service.');
            return false;
        }
    }
    if (step === 2) {
        const purpose = document.getElementById('purpose').value;
        if (!purpose) {
            alert('Please tell us the purpose of the service.');
            return false;
        }
    }
    return true;
}

// ===== MOCK CALENDAR LOGIC =====
let currentDate = new Date(2026, 2, 1); // Mock starting March 2026 for demo consistency
let selectedDateObj = null;

function renderCalendar() {
    const daysContainer = document.getElementById('calendarDays');
    const monthYearText = document.getElementById('currentMonthYear');
    
    daysContainer.innerHTML = '';
    
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthYearText.textContent = `${monthNames[month]} ${year}`;
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // Fill empty days
    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement('div');
        daysContainer.appendChild(emptyCell);
    }
    
    // Fill actual days
    const today = new Date(); // To disable past dates
    
    for (let i = 1; i <= daysInMonth; i++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'date-cell';
        dayCell.textContent = i;
        
        const cellDate = new Date(year, month, i);
        
        // Disable past dates and weekends for example
        if (cellDate < new Date(today.setHours(0,0,0,0)) || cellDate.getDay() === 0 || cellDate.getDay() === 6) {
             dayCell.classList.add('disabled');
        } else {
            dayCell.onclick = () => selectDate(year, month, i, dayCell);
        }
        
        // Highlight previously selected if month was changed back
        if (selectedDateObj && selectedDateObj.getDate() === i && selectedDateObj.getMonth() === month && selectedDateObj.getFullYear() === year) {
            dayCell.classList.add('selected');
        }
        
        daysContainer.appendChild(dayCell);
    }
}

function changeMonth(dir) {
    currentDate.setMonth(currentDate.getMonth() + dir);
    renderCalendar();
}

function selectDate(year, month, date, element) {
    // Remove previous selection
    document.querySelectorAll('.date-cell').forEach(el => el.classList.remove('selected'));
    
    element.classList.add('selected');
    selectedDateObj = new Date(year, month, date);
    
    // Format for display
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    const dateString = selectedDateObj.toLocaleDateString('en-US', options);
    
    document.getElementById('selectedDateText').textContent = dateString;
    document.getElementById('selectedDate').value = dateString;
    
    // Show time slots
    document.getElementById('timeSlots').style.display = 'block';
    
    // Reset time selection
    selectedTime = null;
    document.getElementById('selectedTime').value = '';
    document.querySelectorAll('.time-btn').forEach(btn => btn.classList.remove('selected'));
    
    checkSubmitState();
}

let selectedTime = null;

function selectTime(timeStr) {
    document.querySelectorAll('.time-btn').forEach(btn => {
        btn.classList.remove('selected');
        if (btn.textContent === timeStr) btn.classList.add('selected');
    });
    
    selectedTime = timeStr;
    document.getElementById('selectedTime').value = timeStr;
    
    checkSubmitState();
}

function checkSubmitState() {
    if (selectedDateObj && selectedTime) {
        submitBtn.disabled = false;
    } else {
        submitBtn.disabled = true;
    }
}

// ===== FORM SUBMISSION (MAILTO HOOK) =====
function handleFormSubmit(e) {
    e.preventDefault();
    
    // Gather all data
    const data = {
        name: document.getElementById('name').value,
        company: document.getElementById('company').value,
        service: document.getElementById('service').value,
        purpose: document.getElementById('purpose').value,
        budget: document.getElementById('budget').value,
        extra: document.getElementById('extra').value,
        date: document.getElementById('selectedDate').value,
        time: document.getElementById('selectedTime').value
    };
    
    // Construct email body
    const emailBody = `
New Booking Request from ${data.name}

--- Client ---
Name: ${data.name}
Company: ${data.company || 'N/A'}

--- Project ---
Service Required: ${data.service}
Purpose: ${data.purpose}
Budget: ${data.budget}
Extra Info: ${data.extra || 'None'}

--- Requested Time ---
Date: ${data.date}
Time: ${data.time}
    `.trim();
    
    // Encode for URL
    const subject = encodeURIComponent(`New Meeting Request: ${data.name} - ${data.service}`);
    const body = encodeURIComponent(emailBody);
    
    // Target Email
    const targetEmail = 'contact.abdurrafaymaaz@gmail.com';
    
    // Open Mail Client
    window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
    
    // Show Success State in UI
    document.getElementById('bookingForm').style.display = 'none';
    document.querySelector('.modal-header').style.display = 'none';
    document.getElementById('successState').style.display = 'block';
}

function resetForm() {
    document.getElementById('bookingForm').reset();
    currentStep = 1;
    selectedDateObj = null;
    selectedTime = null;
    document.getElementById('timeSlots').style.display = 'none';
    document.getElementById('successState').style.display = 'none';
    document.getElementById('bookingForm').style.display = 'block';
    document.querySelector('.modal-header').style.display = 'block';
    submitBtn.disabled = true;
    updateModalUI();
    document.querySelectorAll('.step').forEach(el => el.classList.remove('active'));
    document.getElementById('step1').classList.add('active');
}
