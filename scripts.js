document.addEventListener('DOMContentLoaded', () => {
    
    // --- Mock Database (LocalStorage) ---
    const DB_USERS = 'mf_users';
    const DB_CURRENT_USER = 'mf_currentUser';

    function initDB() {
        if (!localStorage.getItem(DB_USERS)) {
            localStorage.setItem(DB_USERS, JSON.stringify([]));
        }
    }
    initDB();

    function getUsers() {
        return JSON.parse(localStorage.getItem(DB_USERS));
    }

    function saveUsers(users) {
        localStorage.setItem(DB_USERS, JSON.stringify(users));
    }

    function getCurrentUser() {
        const email = localStorage.getItem(DB_CURRENT_USER);
        if (!email) return null;
        return getUsers().find(u => u.email === email);
    }

    function updateCurrentUser(userData) {
        const users = getUsers();
        const index = users.findIndex(u => u.email === userData.email);
        if (index !== -1) {
            users[index] = userData;
            saveUsers(users);
        }
    }

    // --- Authentication Logic ---
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;

            const users = getUsers();
            if (users.find(u => u.email === email)) {
                alert('An account with this email already exists.');
                return;
            }

            const newUser = {
                name, email, password,
                data: {
                    bmi: null, bmiCategory: null,
                    weight: 75.0, weightHistory: [75.0],
                    workouts: 0, calories: 0, streak: 0,
                    water: 0, plans: [], bookings: [], recentActivity: []
                }
            };

            users.push(newUser);
            saveUsers(users);
            localStorage.setItem(DB_CURRENT_USER, email);
            alert('Account created successfully! Redirecting to Dashboard...');
            window.location.href = 'dashboard.html';
        });
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            const user = getUsers().find(u => u.email === email && u.password === password);
            if (user) {
                localStorage.setItem(DB_CURRENT_USER, email);
                window.location.href = 'dashboard.html';
            } else {
                alert('Invalid email or password.');
            }
        });
    }

    function logout() {
        localStorage.removeItem(DB_CURRENT_USER);
        window.location.href = 'login.html';
    }

    // --- Dynamic Navbar ---
    const currentUser = getCurrentUser();
    const navAuthSection = document.querySelector('.navbar .d-flex.align-items-center.gap-3');
    
    if (navAuthSection && currentUser) {
        // If on login/signup page, redirect to dashboard
        if (window.location.pathname.includes('login.html') || window.location.pathname.includes('signup.html')) {
            window.location.href = 'dashboard.html';
        }

        // Replace Login button with User Dropdown
        const themeToggleHTML = `
            <button id="themeToggle" class="btn btn-icon btn-outline-light rounded-circle">
                <i class="fa-solid fa-sun" id="themeIcon"></i>
            </button>
        `;
        const userDropdownHTML = `
            <div class="dropdown">
                <button class="btn btn-outline-light dropdown-toggle d-flex align-items-center gap-2" type="button" data-bs-toggle="dropdown">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=ff2a2a&color=fff" class="rounded-circle" width="30" height="30" alt="User">
                    <span>${currentUser.name.split(' ')[0]}</span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end custom-bg-dark border-dark">
                    <li><a class="dropdown-item text-white hover-red" href="dashboard.html"><i class="fa-solid fa-chart-line me-2"></i> Dashboard</a></li>
                    <li><hr class="dropdown-divider border-dark"></li>
                    <li><a class="dropdown-item text-danger hover-red" href="#" id="logoutBtn"><i class="fa-solid fa-sign-out-alt me-2"></i> Logout</a></li>
                </ul>
            </div>
        `;
        navAuthSection.innerHTML = themeToggleHTML + userDropdownHTML;
        
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
        
        // Re-bind theme toggle since we overwrote innerHTML
        bindThemeToggle();
    } else if (navAuthSection && !currentUser) {
        // Not logged in, but trying to access dashboard
        if (window.location.pathname.includes('dashboard.html')) {
            alert('Please login to access the dashboard.');
            window.location.href = 'login.html';
        }
        // Ensure Login button is present (mostly already in HTML, but just in case we need to rebind theme)
        bindThemeToggle();
    }

    // --- Theme Toggle Logic ---
    function bindThemeToggle() {
        const themeToggleBtn = document.getElementById('themeToggle');
        const themeIcon = document.getElementById('themeIcon');
        const htmlElement = document.documentElement;

        if(!themeToggleBtn) return;

        const savedTheme = localStorage.getItem('muscleFitnessTheme') || 'dark';
        htmlElement.setAttribute('data-bs-theme', savedTheme);
        updateThemeIcon(savedTheme, themeIcon);

        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-bs-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            htmlElement.setAttribute('data-bs-theme', newTheme);
            localStorage.setItem('muscleFitnessTheme', newTheme);
            updateThemeIcon(newTheme, themeIcon);
        });
    }

    function updateThemeIcon(theme, iconEl) {
        if (theme === 'dark') {
            iconEl.classList.remove('fa-moon');
            iconEl.classList.add('fa-sun');
        } else {
            iconEl.classList.remove('fa-sun');
            iconEl.classList.add('fa-moon');
        }
    }

    // --- Navbar Scroll Effect ---
    const navbar = document.getElementById('mainNav');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // --- App Logic Interactions ---

    // 1. BMI Saving
    const bmiForm = document.getElementById('bmiForm');
    if (bmiForm) {
        // Code inside bmi.html handles the calculation, we just hook into the submit to save
        bmiForm.addEventListener('submit', () => {
            if (currentUser) {
                setTimeout(() => {
                    const score = document.getElementById('bmiScore').textContent;
                    const cat = document.getElementById('bmiCategory').textContent;
                    currentUser.data.bmi = score;
                    currentUser.data.bmiCategory = cat;
                    updateCurrentUser(currentUser);
                }, 100); // wait for calculation
            }
        });
    }

    // 2. View Plans -> Add Plan
    const addPlanBtns = document.querySelectorAll('.add-plan-btn');
    if (addPlanBtns.length > 0) {
        addPlanBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (!currentUser) {
                    alert('Please login to add this plan to your dashboard.');
                    window.location.href = 'login.html';
                    return;
                }
                const planName = e.target.getAttribute('data-plan');
                if (!currentUser.data.plans.includes(planName)) {
                    currentUser.data.plans.push(planName);
                    updateCurrentUser(currentUser);
                    alert(`"${planName}" has been added to your dashboard!`);
                } else {
                    alert(`You already have "${planName}" in your plans.`);
                }
            });
        });
    }

    // 2.5 Exercise Library Swapping
    const categoryBtns = document.querySelectorAll('.category-btn');
    const exerciseContainer = document.getElementById('exerciseDetailContainer');
    
    if (categoryBtns.length > 0 && exerciseContainer) {
        const exercises = {
            'Chest': {
                title: 'Barbell Bench Press',
                steps: [
                    'Lie on a flat bench. Grip the bar slightly wider than shoulder-width.',
                    'Lift the bar off the rack and hold it straight over you.',
                    'Breathe in and lower the bar slowly to your middle chest.',
                    'Push the bar back to the starting position as you breathe out.'
                ]
            },
            'Back': {
                title: 'Barbell Deadlift',
                steps: [
                    'Stand with your mid-foot under the barbell.',
                    'Bend over and grab the bar with a shoulder-width grip.',
                    'Bend your knees until your shins touch the bar.',
                    'Lift your chest up and straighten your lower back.',
                    'Take a big breath, hold it, and stand up with the weight.'
                ]
            },
            'Legs': {
                title: 'Barbell Squat',
                steps: [
                    'Rest the barbell on your upper back/shoulders.',
                    'Keep your feet shoulder-width apart, toes pointed slightly out.',
                    'Push your hips back and bend your knees to squat down.',
                    'Go below parallel (hips below knees) and push back up.'
                ]
            },
            'Arms': {
                title: 'Dumbbell Bicep Curl',
                steps: [
                    'Stand holding a dumbbell in each hand with palms facing forward.',
                    'Keep your elbows close to your torso.',
                    'Curl the weights up to shoulder level while contracting your biceps.',
                    'Slowly lower the weights back to the starting position.'
                ]
            },
            'Shoulders': {
                title: 'Overhead Press',
                steps: [
                    'Stand with the bar on your front shoulders, hands shoulder-width apart.',
                    'Press the bar overhead until your elbows are locked.',
                    'Shrug your shoulders at the top to engage the traps.',
                    'Lower the bar back to your front shoulders under control.'
                ]
            },
            'Core': {
                title: 'Hanging Leg Raises',
                steps: [
                    'Hang from a pull-up bar with an overhand grip.',
                    'Keep your legs straight and raise them until they are parallel to the floor.',
                    'Engage your core and avoid swinging your body.',
                    'Lower your legs slowly back to the starting position.'
                ]
            }
        };

        categoryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cat = e.currentTarget.getAttribute('data-cat');
                const ex = exercises[cat];
                if (ex) {
                    let stepsHtml = '';
                    ex.steps.forEach(step => {
                        stepsHtml += `<li>${step}</li>`;
                    });

                    exerciseContainer.innerHTML = `
                        <div class="mt-5 p-4 custom-bg-dark rounded-4 border-start border-4 border-danger fade-in">
                            <div class="row align-items-center">
                                <div class="col-md-4">
                                    <div class="bg-dark rounded-3 d-flex flex-column align-items-center justify-content-center border-neon-red" style="height: 200px;">
                                        <i class="fa-solid fa-video text-neon-red fs-1 mb-2"></i>
                                        <span class="text-white fw-bold">Watch ${cat} Tutorial</span>
                                    </div>
                                </div>
                                <div class="col-md-8 mt-4 mt-md-0">
                                    <h3 class="text-white fw-bold">${ex.title}</h3>
                                    <span class="badge bg-danger mb-3">${cat}</span>
                                    <p class="text-light">
                                        <strong>Steps:</strong>
                                        <ol class="text-muted">
                                            ${stepsHtml}
                                        </ol>
                                    </p>
                                </div>
                            </div>
                        </div>
                    `;
                }
            });
        });
    }

    // 3. Start Journey
    const startJourneyBtn = document.getElementById('startJourneyBtn');
    if (startJourneyBtn) {
        startJourneyBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (currentUser) {
                window.location.href = 'dashboard.html';
            } else {
                window.location.href = 'signup.html';
            }
        });
    }

    // 4. Booking Trainer
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!currentUser) {
                alert('Please login to book a session.');
                window.location.href = 'login.html';
                return;
            }
            const trainer = document.getElementById('modalTrainerName').textContent;
            const date = document.getElementById('bookDate').value;
            const time = document.getElementById('bookTime').value;

            currentUser.data.bookings.push({ trainer, date, time });
            updateCurrentUser(currentUser);
            
            alert(`Session booked successfully with ${trainer} on ${date} at ${time}!\nCheck your dashboard for details.`);
            const modal = bootstrap.Modal.getInstance(document.getElementById('bookingModal'));
            modal.hide();
            bookingForm.reset();
        });
    }

    // 5. Dashboard Loading
    if (window.location.pathname.includes('dashboard.html') && currentUser) {
        
        // Update Stats
        document.getElementById('dashName').textContent = currentUser.name.split(' ')[0];
        document.getElementById('dashCalories').textContent = currentUser.data.calories;
        document.getElementById('dashWorkouts').textContent = currentUser.data.workouts;
        document.getElementById('dashWeight').textContent = currentUser.data.weight + ' kg';
        document.getElementById('dashStreak').textContent = currentUser.data.streak;

        // Water
        window.waterIntake = currentUser.data.water || 0;
        updateWaterUI();

        window.addWater = function() {
            if (window.waterIntake < 3.0) {
                window.waterIntake += 0.25;
                currentUser.data.water = window.waterIntake;
                updateCurrentUser(currentUser);
                updateWaterUI();
            }
        };

        function updateWaterUI() {
            const percentage = (window.waterIntake / 3.0) * 100;
            document.getElementById('waterBar').style.width = `${percentage}%`;
            document.getElementById('waterText').textContent = `${window.waterIntake.toFixed(2)} / 3.0 L`;
        }

        // Active Plans
        const plansList = document.getElementById('activePlansList');
        if (plansList) {
            plansList.innerHTML = '';
            if (currentUser.data.plans.length === 0) {
                plansList.innerHTML = '<p class="text-muted">No active plans. <a href="workouts.html" class="text-neon-red">Add one</a>.</p>';
            } else {
                currentUser.data.plans.forEach(plan => {
                    plansList.innerHTML += `<div class="badge bg-danger me-2 mb-2 p-2">${plan}</div>`;
                });
            }
        }

        // Upcoming Bookings
        const bookingCard = document.getElementById('upcomingBookingCard');
        if (bookingCard) {
            if (currentUser.data.bookings.length > 0) {
                // Show most recent future booking
                const nextBooking = currentUser.data.bookings[currentUser.data.bookings.length - 1];
                bookingCard.innerHTML = `
                    <div class="d-flex justify-content-between align-items-center mb-4">
                        <h5 class="fw-bold mb-0">Upcoming Session</h5>
                        <i class="fa-solid fa-calendar-alt fs-3"></i>
                    </div>
                    <h4 class="mb-1">1-on-1 PT with ${nextBooking.trainer}</h4>
                    <p class="mb-4 opacity-75">${nextBooking.date} at ${nextBooking.time} • Main Floor</p>
                    <button class="btn btn-light text-danger fw-bold">Reschedule</button>
                `;
            } else {
                bookingCard.innerHTML = `
                    <h5 class="fw-bold mb-3">No Upcoming Sessions</h5>
                    <p class="opacity-75 mb-4">Book an elite trainer to push your limits.</p>
                    <a href="trainers.html" class="btn btn-light text-danger fw-bold">Find a Trainer</a>
                `;
            }
        }

        // Log Workout
        const logWorkoutForm = document.getElementById('logWorkoutForm');
        if (logWorkoutForm) {
            logWorkoutForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const type = document.getElementById('workoutType').value;
                const duration = parseInt(document.getElementById('workoutDuration').value);
                
                // Add stats
                currentUser.data.workouts += 1;
                // Rough estimate: 8 calories per min
                const caloriesBurned = duration * 8; 
                currentUser.data.calories += caloriesBurned;
                currentUser.data.streak += 1;

                currentUser.data.recentActivity.unshift({
                    type: type,
                    date: 'Just Now'
                });

                updateCurrentUser(currentUser);
                alert(`Workout logged! You burned ~${caloriesBurned} calories.`);
                window.location.reload(); // Quick refresh to update stats
            });
        }
        
        // Render Recent Activity
        const activityList = document.getElementById('recentActivityList');
        if (activityList) {
            activityList.innerHTML = '';
            if (currentUser.data.recentActivity.length === 0) {
                activityList.innerHTML = '<li class="list-group-item bg-transparent text-muted border-dark px-0">No recent activity. Time to sweat!</li>';
            } else {
                currentUser.data.recentActivity.slice(0,3).forEach(act => {
                    let icon = 'fa-dumbbell text-neon-red';
                    if(act.type === 'Cardio') icon = 'fa-person-running text-info';
                    if(act.type === 'Yoga / Mobility') icon = 'fa-yin-yang text-warning';
                    
                    activityList.innerHTML += `
                        <li class="list-group-item bg-transparent text-light border-dark px-0 d-flex justify-content-between align-items-center">
                            <div>
                                <i class="fa-solid ${icon} me-2"></i> ${act.type}
                                <br><small class="text-muted ms-4">${act.date}</small>
                            </div>
                            <span class="badge bg-success">Completed</span>
                        </li>
                    `;
                });
            }
        }

        // Render Chart.js
        const ctx = document.getElementById('progressChart');
        if (ctx) {
            const neonRed = '#ff2a2a';
            const neonRedBg = 'rgba(255, 42, 42, 0.2)';
            new Chart(ctx.getContext('2d'), {
                type: 'line',
                data: {
                    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'Current'],
                    datasets: [{
                        label: 'Weight (kg)',
                        data: [80, 79.2, 78.5, 77.8, 76.5, currentUser.data.weight],
                        borderColor: neonRed,
                        backgroundColor: neonRedBg,
                        borderWidth: 3,
                        pointBackgroundColor: '#fff',
                        pointBorderColor: neonRed,
                        pointBorderWidth: 2,
                        pointRadius: 5,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#a0a0a0' } },
                        x: { grid: { display: false }, ticks: { color: '#a0a0a0' } }
                    }
                }
            });
        }
    }

    // AI Chatbot Trigger Mock
    const chatbotBtn = document.querySelector('.ai-chatbot-trigger button');
    if (chatbotBtn && !window.location.pathname.includes('dashboard.html')) {
        chatbotBtn.addEventListener('click', () => {
            alert('AI Assistant is fully available on the Dashboard page!');
            if(currentUser) window.location.href = 'dashboard.html';
        });
    }

    // --- Reviews Logic (Index Page) ---
    const DB_REVIEWS = 'mf_reviews';
    if (!localStorage.getItem(DB_REVIEWS)) {
        localStorage.setItem(DB_REVIEWS, JSON.stringify([]));
    }

    const reviewsContainer = document.getElementById('reviewsContainer');
    if (reviewsContainer) {
        // Load reviews
        const savedReviews = JSON.parse(localStorage.getItem(DB_REVIEWS));
        
        if (savedReviews.length === 0) {
            reviewsContainer.innerHTML = '<p class="text-muted fst-italic">No reviews yet. Be the first to share your success story!</p>';
        } else {
            savedReviews.forEach((review, index) => {
                const newItem = document.createElement('div');
                newItem.className = index === 0 ? 'carousel-item active' : 'carousel-item';
                newItem.innerHTML = `
                    <div class="p-4 custom-bg-dark rounded-4">
                        <img src="${review.image}" class="rounded-circle mb-3 object-fit-cover" width="60" height="60" alt="${review.name}">
                        <div class="text-warning mb-3">
                            <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
                        </div>
                        <p class="lead text-light fst-italic">"${review.text}"</p>
                        <h5 class="text-white fw-bold mt-4">${review.name}</h5>
                    </div>
                `;
                reviewsContainer.appendChild(newItem);
            });
        }

        // Add Review Form
        const addReviewForm = document.getElementById('addReviewForm');
        if (addReviewForm) {
            addReviewForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const name = document.getElementById('reviewName').value;
                const text = document.getElementById('reviewText').value;
                const fileInput = document.getElementById('reviewImage');
                
                if (fileInput.files && fileInput.files[0]) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        const imageBase64 = e.target.result;
                        const newReview = { name, text, image: imageBase64 };
                        
                        // Save
                        const reviews = JSON.parse(localStorage.getItem(DB_REVIEWS));
                        reviews.push(newReview);
                        localStorage.setItem(DB_REVIEWS, JSON.stringify(reviews));

                        alert('Review added successfully!');
                        
                        // Close modal and refresh to show review
                        const modalEl = document.getElementById('addReviewModal');
                        const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
                        modal.hide();
                        window.location.reload();
                    };
                    reader.readAsDataURL(fileInput.files[0]);
                }
            });
        }
    }

    // --- Trainers Logic (Admin & Trainers Page) ---
    const DB_TRAINERS = 'mf_trainers';
    const defaultTrainers = [
        {
            id: 1,
            name: 'Hamza Ali',
            specialty: 'Strength & Powerlifting',
            rating: 5,
            reviews: 124,
            desc: '10+ years experience. Specializes in building raw strength and powerlifting mechanics.',
            image: null, // null means use default icon
            icon: 'fa-user-ninja'
        },
        {
            id: 2,
            name: 'Fatima Tariq',
            specialty: 'Fat Loss & HIIT',
            rating: 4.5,
            reviews: 98,
            desc: 'High-energy sessions guaranteed to make you sweat and shred fat fast.',
            image: null,
            icon: 'fa-user-astronaut'
        },
        {
            id: 3,
            name: 'Dr. Usman',
            specialty: 'Mobility & Yoga',
            rating: 5,
            reviews: 150,
            desc: 'Focuses on longevity, flexibility, and injury prevention.',
            image: null,
            icon: 'fa-user-doctor'
        }
    ];

    if (!localStorage.getItem(DB_TRAINERS)) {
        localStorage.setItem(DB_TRAINERS, JSON.stringify(defaultTrainers));
    }

    const trainersContainer = document.getElementById('trainersContainer');
    if (trainersContainer) {
        const savedTrainers = JSON.parse(localStorage.getItem(DB_TRAINERS));
        trainersContainer.innerHTML = '';
        savedTrainers.forEach(trainer => {
            
            let visualHTML = '';
            if (trainer.image) {
                visualHTML = `<img src="${trainer.image}" class="img-fluid w-100 object-fit-cover" style="height: 200px;" alt="${trainer.name}">`;
            } else {
                visualHTML = `<div class="bg-dark text-center py-5"><i class="fa-solid ${trainer.icon} fs-1 text-neon-red"></i></div>`;
            }

            let starsHTML = '';
            for(let i=0; i<Math.floor(trainer.rating); i++) starsHTML += '<i class="fa-solid fa-star"></i>';
            if(trainer.rating % 1 !== 0) starsHTML += '<i class="fa-solid fa-star-half-stroke"></i>';

            trainersContainer.innerHTML += `
                <div class="col-lg-4 col-md-6">
                    <div class="card custom-bg-dark border-0 rounded-4 h-100 hover-lift overflow-hidden">
                        ${visualHTML}
                        <div class="card-body p-4 text-center">
                            <h4 class="text-white fw-bold mb-1">${trainer.name}</h4>
                            <p class="text-neon-red small fw-bold mb-3">${trainer.specialty}</p>
                            <div class="text-warning mb-3">
                                ${starsHTML}
                                <span class="text-muted ms-1">(${trainer.reviews} Reviews)</span>
                            </div>
                            <p class="text-muted small mb-4">${trainer.desc}</p>
                            <button class="btn btn-outline-light w-100 book-btn" data-bs-toggle="modal" data-bs-target="#bookingModal" data-trainer="${trainer.name}">Book Session</button>
                        </div>
                    </div>
                </div>
            `;
        });

        // Re-bind book buttons
        document.querySelectorAll('.book-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const trainerName = e.target.getAttribute('data-trainer');
                document.getElementById('modalTrainerName').textContent = trainerName;
            });
        });
    }

    // --- Admin Logic ---
    const adminTrainersList = document.getElementById('adminTrainersList');
    if (adminTrainersList) {
        function renderAdminTrainers() {
            const savedTrainers = JSON.parse(localStorage.getItem(DB_TRAINERS));
            adminTrainersList.innerHTML = '';
            savedTrainers.forEach(trainer => {
                adminTrainersList.innerHTML += `
                    <div class="list-group-item custom-bg-dark text-white border-dark d-flex justify-content-between align-items-center mb-2 rounded">
                        <div>
                            <h5 class="mb-0 fw-bold">${trainer.name}</h5>
                            <small class="text-neon-red">${trainer.specialty}</small>
                        </div>
                        <button class="btn btn-sm btn-outline-light edit-trainer-btn" data-id="${trainer.id}">Edit</button>
                    </div>
                `;
            });

            // Bind Edit Buttons
            document.querySelectorAll('.edit-trainer-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(e.target.getAttribute('data-id'));
                    const trainer = JSON.parse(localStorage.getItem(DB_TRAINERS)).find(t => t.id === id);
                    
                    document.getElementById('editTrainerId').value = trainer.id;
                    document.getElementById('editTrainerName').value = trainer.name;
                    document.getElementById('editTrainerSpecialty').value = trainer.specialty;
                    document.getElementById('editTrainerDesc').value = trainer.desc;
                    
                    const modalEl = document.getElementById('editTrainerModal');
                    const modal = new bootstrap.Modal(modalEl);
                    modal.show();
                });
            });
        }
        renderAdminTrainers();

        // Handle Save Edit
        const editTrainerForm = document.getElementById('editTrainerForm');
        if (editTrainerForm) {
            editTrainerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const id = parseInt(document.getElementById('editTrainerId').value);
                const name = document.getElementById('editTrainerName').value;
                const specialty = document.getElementById('editTrainerSpecialty').value;
                const desc = document.getElementById('editTrainerDesc').value;
                const fileInput = document.getElementById('editTrainerImage');

                const trainers = JSON.parse(localStorage.getItem(DB_TRAINERS));
                const index = trainers.findIndex(t => t.id === id);

                if (fileInput.files && fileInput.files[0]) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        trainers[index].image = e.target.result;
                        trainers[index].name = name;
                        trainers[index].specialty = specialty;
                        trainers[index].desc = desc;
                        localStorage.setItem(DB_TRAINERS, JSON.stringify(trainers));
                        alert('Trainer updated successfully!');
                        window.location.reload();
                    };
                    reader.readAsDataURL(fileInput.files[0]);
                } else {
                    trainers[index].name = name;
                    trainers[index].specialty = specialty;
                    trainers[index].desc = desc;
                    localStorage.setItem(DB_TRAINERS, JSON.stringify(trainers));
                    alert('Trainer updated successfully!');
                    window.location.reload();
                }
            });
        }
    }
});
