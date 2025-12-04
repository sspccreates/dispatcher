// Cloudflare Worker Entry Point
addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request));
});

/**
 * Handles incoming requests and generates the full HTML response.
 * @param {Request} request The incoming request object.
 */
async function handleRequest(request) {
  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Security Dispatch Console V2</title>
    <!-- Tailwind CSS CDN for modern styling -->
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        /* Custom aesthetics for the dispatcher panel */
        :root {
            --primary-color: #2563eb; /* blue-600 */
        }
        body {
            font-family: 'Inter', sans-serif;
        }
        /* Style for the simulated 'Next.js' dark mode look */
        .dark-mode-bg {
            background-color: #0f172a; /* slate-900 */
        }
        .card-bg {
            background-color: #1e293b; /* slate-800 */
        }
        /* Pulse animation for active alerts */
        @keyframes pulse-alert {
            0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7); }
            70% { box-shadow: 0 0 0 10px rgba(220, 38, 38, 0); }
            100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
        }
        .alert-pulse {
            animation: pulse-alert 2s infinite;
        }
        /* Custom scrollbar for log */
        .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #475569; /* slate-600 */
            border-radius: 3px;
        }
        .loading-overlay {
            transition: opacity 0.3s ease-in-out;
        }
        /* Toast Notification Container */
        #toast-container {
            position: fixed;
            bottom: 1.5rem;
            right: 1.5rem;
            z-index: 1000;
            display: flex;
            flex-direction: column;
            gap: 0.75rem;
        }
        .toast {
            animation: slideIn 0.3s ease-out, fadeOut 0.5s 4.5s forwards;
        }
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeOut {
            to { opacity: 0; display: none; }
        }
    </style>
</head>
<body class="dark-mode-bg text-gray-100 h-screen w-screen overflow-hidden flex flex-col">

    <!-- Loading Overlay -->
    <div id="loading-overlay" class="loading-overlay fixed inset-0 dark-mode-bg z-[100] flex flex-col items-center justify-center">
        <svg class="animate-spin h-10 w-10 text-blue-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p class="text-lg font-medium text-blue-400">Initializing Secure Dispatch System...</p>
    </div>

    <!-- Main Application Container -->
    <div id="app" class="flex flex-col flex-grow p-4 md:p-6 w-full h-full overflow-hidden">
        <!-- Header -->
        <header class="flex justify-between items-center pb-4 border-b border-slate-700 flex-shrink-0">
            <h1 class="text-4xl font-extrabold text-blue-400">Regional Dispatch 01</h1>
            <div class="flex items-center space-x-4">
                <div class="text-sm font-medium px-3 py-1 bg-yellow-900 rounded-lg shadow-lg flex items-center space-x-2">
                    <svg class="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M10 2a8 8 0 00-8 8c0 4.418 3.582 8 8 8 4.418 0 8-3.582 8-8s-3.582-8-8-8zm0 14a6 6 0 100-12 6 6 0 000 12zm0-7a1 1 0 00-1 1v2a1 1 0 102 0v-2a1 1 0 00-1-1z"></path></svg>
                    <span id="credits-display" class="text-yellow-200 font-bold">1000 Credits</span>
                </div>
                <span id="dispatcher-id" class="text-sm font-medium text-slate-400">Dispatcher ID: D-401-ALPHA</span>
                <button id="settings-btn" class="text-sm font-medium px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition shadow-lg">
                    Settings
                </button>
            </div>
        </header>

        <!-- Main Panel Grid -->
        <div class="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-6 mt-6 flex-grow overflow-hidden">

            <!-- Units Panel (Col 1) -->
            <div class="md:col-span-1 card-bg p-4 rounded-xl shadow-2xl flex flex-col overflow-hidden">
                <h2 class="text-xl font-semibold mb-4 text-green-300 border-b border-slate-700 pb-2">Field Units</h2>
                <div id="units-container" class="space-y-3 custom-scrollbar overflow-y-auto pr-2 flex-grow">
                    <!-- Units will be rendered here by JavaScript -->
                </div>
                <div class="pt-4 mt-4 border-t border-slate-700">
                    <button id="buy-unit-btn" onclick="purchaseUnit()" class="w-full px-3 py-2 rounded-lg bg-green-600 hover:bg-green-700 transition font-semibold">
                        Recruit Unit (500 Cr)
                    </button>
                </div>
            </div>

            <!-- Zone Statuses (Col 2-3) -->
            <div class="md:col-span-2 card-bg p-4 rounded-xl shadow-2xl flex flex-col overflow-hidden">
                <h2 class="text-xl font-semibold mb-4 text-blue-300 border-b border-slate-700 pb-2">Sensor Zone Status</h2>
                <div id="zones-container" class="grid grid-cols-2 lg:grid-cols-3 gap-4 custom-scrollbar overflow-y-auto pr-2">
                    <!-- Zones will be rendered here by JavaScript -->
                </div>
            </div>

            <!-- Active Calls (Col 4) -->
            <div class="md:col-span-1 card-bg p-4 rounded-xl shadow-2xl flex flex-col overflow-hidden">
                <h2 class="text-xl font-semibold mb-4 text-red-300 border-b border-slate-700 pb-2">Active Dispatches (\u26a0 Calls)</h2>
                <div id="calls-container" class="space-y-4 custom-scrollbar overflow-y-auto pr-2">
                    <p id="no-calls-message" class="text-slate-500 italic text-sm">No critical calls currently active.</p>
                    <!-- Calls will be rendered here by JavaScript -->
                </div>
            </div>

            <!-- Event Log (Col 5) -->
            <div class="md:col-span-1 card-bg p-4 rounded-xl shadow-2xl flex flex-col overflow-hidden">
                <h2 class="text-xl font-semibold mb-4 text-blue-300 border-b border-slate-700 pb-2">Real-time Event Log</h2>
                <div id="event-log" class="custom-scrollbar overflow-y-auto space-y-2 text-sm flex-grow pr-2">
                    <!-- Log entries will be added here -->
                </div>
            </div>
        </div>

        <!-- Global Status Bar (Footer) -->
        <div id="global-status-card" class="card-bg p-3 mt-4 rounded-xl shadow-2xl flex items-center justify-between transition-all duration-300 flex-shrink-0">
            <div class="flex items-center space-x-3">
                <svg class="w-6 h-6 text-green-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944c6.83-2.913 10.155 1.487 9.876 6.551.246 1.121.144 2.26.113 3.393-.136 5.86-5.874 10.372-11.889 8.653-6.015 1.718-11.753-2.793-11.889-8.653C.729 9.176.716 8.272.703 7.37.581 4.316 3.193.308 9.103 2.502" />
                </svg>
                <span class="text-lg font-bold">System Status:</span>
            </div>
            <span id="global-status-text" class="px-3 py-0.5 text-md font-semibold rounded-full bg-green-700 text-green-200">ARMED (Secure)</span>
        </div>
    </div>

    <!-- Settings Modal (Hidden by default) -->
    <div id="settings-modal" class="fixed inset-0 bg-black bg-opacity-75 hidden z-50 flex items-center justify-center p-4">
        <div class="card-bg w-full max-w-lg rounded-xl p-6 shadow-2xl text-white">
            <h2 class="text-2xl font-bold mb-4 border-b border-slate-700 pb-2 text-blue-300">System Settings</h2>
            <div class="space-y-4">
                <!-- Difficulty Selector -->
                <div class="flex justify-between items-center p-3 rounded-lg bg-slate-700">
                    <label for="difficulty-select" class="font-medium">Game Difficulty</label>
                    <select id="difficulty-select" class="p-2 bg-slate-800 border border-slate-600 rounded-lg text-sm w-1/2">
                        <option value="easy">Easy (Slower Timers, More Credits)</option>
                        <option value="medium">Medium (Standard)</option>
                        <option value="hard">Hard (Faster Timers, Less Credits)</option>
                    </select>
                </div>
                <!-- Setting 1: Theme Toggle (Simulated - currently forced dark) -->
                <div class="flex justify-between items-center p-3 rounded-lg bg-slate-700">
                    <label for="theme-toggle" class="font-medium">Dark Mode (Forced for UI)</label>
                    <input type="checkbox" id="theme-toggle" checked disabled class="form-checkbox h-5 w-5 text-blue-600 rounded opacity-50">
                </div>
                <!-- Setting 2: Notification Sound Mock -->
                <div class="flex justify-between items-center p-3 rounded-lg bg-slate-700">
                    <label for="notif-toggle" class="font-medium">Enable Audible Alerts</label>
                    <input type="checkbox" id="notif-toggle" checked class="form-checkbox h-5 w-5 text-blue-600 rounded">
                </div>
                <!-- Setting 3: Dispatch API Endpoint Mock -->
                <div class="p-3 rounded-lg bg-slate-700 space-y-2">
                    <label for="api-key" class="font-medium block">Mock Dispatch API Endpoint</label>
                    <input type="text" id="api-key" placeholder="Enter Mock URL (e.g., https://dispatch.api/v1)"
                        class="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500">
                </div>

            </div>
            <div class="mt-6 flex justify-end">
                <button id="close-settings-btn" class="px-4 py-2 bg-slate-600 hover:bg-slate-700 rounded-lg transition">Close</button>
            </div>
        </div>
    </div>
    
    <!-- Toast Notification Container (Bottom Right) -->
    <div id="toast-container">
        <!-- Toasts will be appended here -->
    </div>


    <script>
        // --- START OF EMBEDDED JAVASCRIPT LOGIC ---

        // --- GAME STATE ---
        let credits = 1000;
        let nextUnitId = 4; // Start unit numbering after initial units

        // Mock Persistence for Settings
        let settings = {
            darkMode: true,
            notifications: true,
            apiKey: 'https://mock.dispatch.api/v1',
            difficulty: 'medium'
        };
        
        // Timer scaling based on difficulty (Multiplier for time elapsed per tick)
        const difficultyScale = {
            easy: 0.5, // Timer runs slower (more time to respond)
            medium: 1.0, // Standard
            hard: 2.0 // Timer runs faster (less time to respond)
        };
        
        // Base resolution time in seconds (P1 is shortest/most urgent)
        const baseResolutionTime = {
            1: 100, // P1 (Critical)
            2: 150, // P2 (High)
            3: 200, // P3 (Standard)
        };

        // Simulated Dispatch Data Model
        let zones = [
            { id: 101, name: "Main Lobby", status: "Secure", armed: true, type: "Motion" },
            { id: 102, name: "Server Room Entry", status: "Secure", armed: true, type: "Access" },
            { id: 201, name: "North Warehouse Door", status: "Secure", armed: true, type: "Contact" },
            { id: 202, name: "Loading Dock 1", status: "Secure", armed: true, type: "Contact" },
            { id: 301, name: "Admin Office", status: "Disarmed", armed: false, type: "Motion" },
            { id: 302, name: "Executive Suite Window", status: "Secure", armed: true, type: "Glass Break" },
        ];

        let calls = []; // Active dispatch calls
        let nextCallId = 1000;

        let units = [
            { id: 'U-01', name: 'Unit Alpha', status: 'Available', location: 'HQ Bay 1', currentCallId: null },
            { id: 'U-02', name: 'Unit Bravo', status: 'Available', location: 'Sector 3', currentCallId: null },
            { id: 'U-03', name: 'Unit Charlie', status: 'Dispatched', location: 'Call #998', currentCallId: 998 },
        ];

        // Utility DOM Elements
        const loadingOverlay = document.getElementById('loading-overlay');
        const zonesContainer = document.getElementById('zones-container');
        const eventLog = document.getElementById('event-log');
        const globalStatusText = document.getElementById('global-status-text');
        const globalStatusCard = document.getElementById('global-status-card');
        const unitsContainer = document.getElementById('units-container');
        const callsContainer = document.getElementById('calls-container');
        const noCallsMessage = document.getElementById('no-calls-message');
        const creditsDisplay = document.getElementById('credits-display');


        // --- UI Feedback & Utilities ---

        /**
         * Simulates a processing delay with a loading spinner.
         * @param {number} durationMs Duration in milliseconds.
         */
        function showLoading(durationMs = 500) {
            loadingOverlay.classList.remove('hidden', 'opacity-0');
            loadingOverlay.classList.add('opacity-100');
            setTimeout(() => {
                loadingOverlay.classList.remove('opacity-100');
                loadingOverlay.classList.add('opacity-0');
                setTimeout(() => loadingOverlay.classList.add('hidden'), 300);
            }, durationMs);
        }

        /**
         * Displays a temporary toast notification in the bottom right.
         */
        function showToast(message, type = 'info') {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');
            toast.className = 'toast p-3 rounded-xl shadow-xl max-w-sm w-full flex items-center space-x-3 text-sm';

            let bgColor = 'bg-blue-600';
            let icon = 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'; // Info

            if (type === 'success') {
                bgColor = 'bg-green-600';
                icon = 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'; // Check
            } else if (type === 'error') {
                bgColor = 'bg-red-600';
                icon = 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z'; // X
            } else if (type === 'warning') {
                bgColor = 'bg-yellow-600';
                icon = 'M12 9v2m0 4h.01m-6.938-2.5a8.977 8.977 0 01-1.282 3.615l.135.135a.5.5 0 00.707 0l.375-.375a.5.5 0 000-.707L4.76 13.5a9 9 0 0114.48 0l-.375.375a.5.5 0 000 .707l.375.375a.5.5 0 00.707 0l.135-.135a8.977 8.977 0 01-1.282-3.615'; // Warning
            }

            toast.classList.add(bgColor);
            toast.innerHTML = \`
                <svg class="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="\${icon}"></path>
                </svg>
                <span class="flex-grow">\${message}</span>
            \`;

            container.appendChild(toast);

            // Remove after 5 seconds
            setTimeout(() => {
                toast.remove();
            }, 5000);
        }

        /**
         * Adds a new event entry to the log panel.
         */
        function logEvent(message, level = 'info') {
            const now = new Date();
            const time = now.toLocaleTimeString();
            const logEntry = document.createElement('p');
            logEntry.className = 'p-1 rounded-lg transition-all duration-300';

            let colorClass = 'text-slate-300';
            if (level === 'alert') {
                colorClass = 'bg-red-900 text-red-300 font-semibold border-l-4 border-red-500';
            } else if (level === 'success') {
                colorClass = 'bg-green-900 text-green-300 font-semibold border-l-4 border-green-500';
            } else if (level === 'dispatch') {
                colorClass = 'bg-blue-900 text-blue-300 font-semibold border-l-4 border-blue-500';
            }

            logEntry.className += ' ' + colorClass;
            logEntry.innerHTML = \`<span class="text-slate-500">[\${time}]</span> \${message}\`;

            eventLog.prepend(logEntry);
            if (settings.notifications && level === 'alert') {
                console.warn("AUDIBLE ALERT: New Call Generated!");
            }
            while (eventLog.children.length > 50) {
                eventLog.removeChild(eventLog.lastChild);
            }
        }

        /**
         * Formats seconds into MM:SS string.
         */
        function formatTime(seconds) {
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = Math.floor(seconds % 60);
            return \`\${minutes.toString().padStart(2, '0')}:\${remainingSeconds.toString().padStart(2, '0')}\`;
        }

        // --- Rendering Functions ---

        /**
         * Renders the UI card for a single security zone.
         */
        function renderZoneCard(zone) {
            let statusClasses = 'bg-green-700 text-green-100';
            let mainActionBtn = '';

            switch (zone.status) {
                case 'Alert':
                    statusClasses = 'bg-red-700 text-red-100 alert-pulse';
                    mainActionBtn = \`
                        <button onclick="resolveAlert(\${zone.id})"
                                class="text-xs px-3 py-1 rounded-lg bg-red-800 hover:bg-red-900 transition">
                            Acknowledge & Secure
                        </button>
                    \`;
                    break;
                case 'Disarmed':
                    statusClasses = 'bg-yellow-700 text-yellow-100';
                    mainActionBtn = \`
                        <button onclick="toggleArming(\${zone.id})"
                                class="text-xs px-3 py-1 rounded-lg bg-green-600 hover:bg-green-700 transition">
                            Arm Zone
                        </button>
                    \`;
                    break;
                case 'Secure':
                default:
                    if (zone.armed) {
                        statusClasses = 'bg-green-700 text-green-100';
                        mainActionBtn = \`
                            <button onclick="toggleArming(\${zone.id})"
                                    class="text-xs px-3 py-1 rounded-lg bg-yellow-600 hover:bg-yellow-700 transition">
                                Disarm
                            </button>
                        \`;
                    } else {
                        statusClasses = 'bg-slate-700 text-slate-300'; // Visually distinct disarmed/inactive
                        mainActionBtn = \`
                            <button onclick="toggleArming(\${zone.id})"
                                    class="text-xs px-3 py-1 rounded-lg bg-green-600 hover:bg-green-700 transition">
                                Arm Zone
                            </button>
                        \`;
                    }
                    break;
            }

            const secondaryBtn = zone.status !== 'Alert' ?
                \`<button onclick="simulateEvent(\${zone.id}, 'Alert')"
                         class="text-xs px-2 py-1 rounded-lg bg-slate-500 hover:bg-slate-600 transition">
                    Test Trigger
                </button>\` : '';

            const cardHtml = \`
                <div id="zone-\${zone.id}" class="p-4 rounded-xl shadow-lg transition-all duration-300 \${statusClasses}">
                    <div class="flex justify-between items-center mb-2">
                        <span class="text-lg font-bold">\${zone.name}</span>
                        <span class="text-xs font-mono px-2 py-0.5 rounded bg-black bg-opacity-30">ID:\${zone.id}</span>
                    </div>
                    <p class="text-sm italic mb-3">Type: \${zone.type} | Armed: \${zone.armed ? 'YES' : 'NO'}</p>
                    <div class="flex justify-between items-center space-x-2">
                        \${mainActionBtn}
                        \${secondaryBtn}
                    </div>
                </div>
            \`;

            let existing = document.getElementById(\`zone-\${zone.id}\`);
            if (existing) {
                existing.outerHTML = cardHtml;
            } else {
                zonesContainer.insertAdjacentHTML('beforeend', cardHtml);
            }
        }

        /**
         * Renders the Active Dispatches (Calls) panel.
         */
        function renderCallsPanel() {
            callsContainer.innerHTML = '';
            if (calls.length === 0) {
                noCallsMessage.classList.remove('hidden');
                callsContainer.appendChild(noCallsMessage);
                return;
            }
            noCallsMessage.classList.add('hidden');

            calls.forEach(call => {
                const assignedUnit = units.find(u => u.currentCallId === call.id);
                const unitStatus = assignedUnit ? \`\u27a4 \${assignedUnit.id}\` : 'None Assigned';
                
                const dispatchBtnClasses = assignedUnit ? 'opacity-50 cursor-not-allowed bg-slate-700' : 'bg-blue-600 hover:bg-blue-700';
                const dispatchBtnDisabled = assignedUnit ? 'disabled' : '';

                // Timer color logic
                const timerRatio = call.secondsRemaining / call.maxTime;
                let timerClass = 'text-green-400';
                if (timerRatio < 0.25) {
                    timerClass = 'text-red-400 font-bold';
                } else if (timerRatio < 0.5) {
                    timerClass = 'text-yellow-400';
                }
                
                const priorityClass = call.priority === 1 ? 'bg-red-800' : call.priority === 2 ? 'bg-yellow-800' : 'bg-green-800';

                const callHtml = \`
                    <div id="call-\${call.id}" class="p-3 border border-red-500 rounded-lg bg-red-900/50 shadow-md">
                        <div class="flex justify-between items-center mb-1">
                            <p class="text-sm font-bold text-red-300">Call #\${call.id}</p>
                            <span class="text-xs px-2 py-0.5 rounded \${priorityClass}">P\${call.priority}</span>
                        </div>
                        <p class="text-xs text-slate-300 mb-1 font-medium">\${call.description}</p>
                        <p class="text-xs text-red-200 mb-2">Zone: \${call.zone.name} (\${call.zone.id})</p>
                        
                        <div class="flex justify-between items-center mb-3">
                            <span class="text-xs text-slate-400">Unit: \${unitStatus}</span>
                            <span id="call-timer-\${call.id}" class="text-sm \${timerClass}">\${formatTime(call.secondsRemaining)}</span>
                        </div>
                        
                        <div class="flex justify-between space-x-2">
                            <select id="unit-select-\${call.id}" class="w-1/2 p-1 text-xs bg-slate-800 border border-slate-600 rounded">
                                <option value="" selected disabled>Select Unit</option>
                                \${units.filter(u => u.status === 'Available').map(u => \`<option value="\${u.id}">\${u.id} - \${u.name}</option>\`).join('')}
                            </select>
                            <button onclick="dispatchUnit(\${call.id}, document.getElementById('unit-select-\${call.id}').value)"
                                    class="w-1/2 text-xs px-2 py-1 rounded-lg transition \${dispatchBtnClasses}" \${dispatchBtnDisabled}>
                                Dispatch
                            </button>
                        </div>
                    </div>
                \`;
                callsContainer.insertAdjacentHTML('beforeend', callHtml);
            });
        }

        /**
         * Renders the Field Units panel.
         */
        function renderUnitsPanel() {
            unitsContainer.innerHTML = '';
            units.forEach(unit => {
                let statusClass = 'text-green-400';
                let actionBtn = '';
                let statusText = unit.status;

                if (unit.status === 'Dispatched') {
                    statusClass = 'text-red-400 animate-pulse';
                    statusText = \`Dispatched (\${unit.location})\`;
                    
                    const callIdMatch = unit.location.match(/Call #(\d+)/);
                    if (callIdMatch) {
                        const callId = parseInt(callIdMatch[1], 10);
                        actionBtn = \`
                            <button onclick="resolveCall(\${callId}, true)"
                                    class="text-xs px-2 py-1 rounded-lg bg-green-600 hover:bg-green-700 transition">
                                Resolve Call
                            </button>
                        \`;
                    }
                } else if (unit.status === 'En Route') {
                    statusClass = 'text-yellow-400';
                }

                const unitHtml = \`
                    <div class="p-3 rounded-lg bg-slate-700 shadow-lg">
                        <div class="flex justify-between items-center">
                            <span class="font-bold text-base">\${unit.name} (\${unit.id})</span>
                            <span class="text-xs font-mono px-2 py-0.5 rounded \${statusClass}">\${unit.status}</span>
                        </div>
                        <p class="text-xs text-slate-400 mb-2">Location: \${unit.location}</p>
                        \${actionBtn}
                    </div>
                \`;
                unitsContainer.insertAdjacentHTML('beforeend', unitHtml);
            });
        }
        
        /**
         * Renders the credits display.
         */
        function renderCredits() {
            creditsDisplay.textContent = \`\${credits} Credits\`;
            
            const buyButton = document.getElementById('buy-unit-btn');
            if (buyButton) {
                if (credits < 500) {
                    buyButton.disabled = true;
                    buyButton.classList.add('opacity-50', 'cursor-not-allowed');
                    buyButton.classList.remove('hover:bg-green-700');
                } else {
                    buyButton.disabled = false;
                    buyButton.classList.remove('opacity-50', 'cursor-not-allowed');
                    buyButton.classList.add('hover:bg-green-700');
                }
            }
        }

        /**
         * Redraws all panels and updates global status.
         */
        function renderApp() {
            zones.forEach(renderZoneCard);
            renderCallsPanel();
            renderUnitsPanel();
            renderCredits();
            updateGlobalStatus();
        }

        /**
         * Updates the global status based on all zone statuses and active calls.
         */
        function updateGlobalStatus() {
            const hasAlert = zones.some(z => z.status === 'Alert');
            const hasActiveCalls = calls.length > 0;
            const isFullyDisarmed = zones.every(z => z.status === 'Disarmed');

            globalStatusCard.className = 'card-bg p-3 mt-4 rounded-xl shadow-2xl flex items-center justify-between transition-all duration-300 flex-shrink-0';
            globalStatusText.className = 'px-3 py-0.5 text-md font-semibold rounded-full';

            if (hasAlert || hasActiveCalls) {
                globalStatusText.textContent = \`CRITICAL: \${calls.length} Active Calls\`;
                globalStatusText.classList.remove('bg-green-700', 'bg-yellow-800');
                globalStatusText.classList.add('bg-red-800', 'text-red-200');
                globalStatusCard.classList.add('alert-pulse');
            } else if (isFullyDisarmed) {
                globalStatusText.textContent = 'DISARMED (Local)';
                globalStatusText.classList.remove('bg-green-700', 'bg-red-800');
                globalStatusText.classList.add('bg-yellow-800', 'text-yellow-200');
                globalStatusCard.classList.remove('alert-pulse');
            } else {
                globalStatusText.textContent = 'ARMED (Secure)';
                globalStatusText.classList.remove('bg-red-800', 'bg-yellow-800');
                globalStatusText.classList.add('bg-green-700', 'text-green-200');
                globalStatusCard.classList.remove('alert-pulse');
            }
        }

        // --- Core Dispatch Logic ---

        /**
         * Toggles the armed state of a zone.
         */
        window.toggleArming = (zoneId) => {
            showLoading(200);
            const zone = zones.find(z => z.id === zoneId);
            if (!zone || zone.status === 'Alert') return;

            const isArmed = zone.armed;
            zone.armed = !isArmed;

            if (isArmed) {
                zone.status = 'Disarmed';
                logEvent(\`Zone \${zone.name} (\${zone.id}) manually DISARMED.\`, 'info');
                showToast(\`Zone \${zone.id} Disarmed.\`, 'warning');
            } else {
                zone.status = 'Secure';
                logEvent(\`Zone \${zone.name} (\${zone.id}) manually ARMED.\`, 'success');
                showToast(\`Zone \${zone.id} Armed and Secured.\`, 'success');
            }
            renderApp();
        }
        
        /**
         * Gets a descriptive string and priority for a call based on the zone type.
         */
        function getCallDetails(zone) {
            let priority = 3; // Default to P3
            let description = \`Unconfirmed activity in the \${zone.name} area.\`;

            switch(zone.type) {
                case 'Access':
                    priority = 1; // Critical
                    description = \`Forced entry detected on \${zone.name} door. Immediate dispatch required.\`;
                    break;
                case 'Glass Break':
                    priority = 1; // Critical
                    description = \`Acoustic signature confirms glass breakage at \${zone.name}.\`;
                    break;
                case 'Contact':
                    priority = 2; // High
                    description = \`A \${zone.type} sensor triggered open/close anomaly at \${zone.name}.\`;
                    break;
                case 'Motion':
                    priority = 3; // Standard
                    description = \`Unscheduled motion sensor activation in \${zone.name}.\`;
                    break;
            }
            return { priority, description };
        }

        /**
         * Simulates a change in a zone's status. Triggers a call if status is 'Alert'.
         */
        window.simulateEvent = (zoneId, newStatus) => {
            showLoading(300);
            const zone = zones.find(z => z.id === zoneId);
            if (!zone || zone.status === newStatus) return;

            const oldStatus = zone.status;
            zone.status = newStatus;

            if (newStatus === 'Alert' && oldStatus !== 'Alert') {
                const { priority, description } = getCallDetails(zone);
                const maxTime = baseResolutionTime[priority] / difficultyScale[settings.difficulty];

                const call = {
                    id: nextCallId++,
                    zone: { ...zone },
                    timestamp: Date.now(), // Use time in ms for timer
                    priority: priority,
                    description: description,
                    maxTime: maxTime,
                    secondsRemaining: maxTime,
                    assignedUnit: null
                };
                calls.push(call);
                logEvent(\`\u26a0\ufe0f PRIORITY \${priority} ALERT: \${zone.name} - Call #\${call.id} generated.\`, 'alert');
                showToast(\`P\${priority} Call generated at \${zone.name}!\`, 'error');
            }

            renderApp();
        }

        /**
         * Resolves the alert on a zone and clears the corresponding call.
         * @param {boolean} rewarded True if resolution was successful (dispatched unit arrived).
         */
        function closeCall(callId, rewarded = false) {
            const callIndex = calls.findIndex(c => c.id === callId);
            if (callIndex === -1) return;
            const call = calls[callIndex];
            const zone = zones.find(z => z.id === call.zone.id);
            const callIdInt = call.id;

            // 1. Clear zone status (if applicable)
            if (zone) {
                zone.status = zone.armed ? 'Secure' : 'Disarmed';
            }

            // 2. Free up unit if assigned
            const assignedUnit = units.find(u => u.currentCallId === callIdInt);
            if (assignedUnit) {
                assignedUnit.status = 'Available';
                assignedUnit.location = 'HQ';
                assignedUnit.currentCallId = null;
                logEvent(\`Unit \${assignedUnit.id} released from Call #\${callIdInt}.\`, 'success');
            }

            // 3. Reward/Penalty
            if (rewarded) {
                const creditReward = 150 * (call.priority / 3); // Better reward for higher priority
                credits += creditReward;
                logEvent(\`Dispatch successful! +\${creditReward} Credits.\`, 'success');
                showToast(\`Call #\${callIdInt} resolved! Earned \${creditReward} Cr.\`, 'success');
            } else {
                const penalty = 100 * (call.priority); // Higher penalty for higher priority
                credits -= penalty;
                logEvent(\`Call #\${callIdInt} failed to resolve in time! -\${penalty} Credits.\`, 'alert');
                showToast(\`Call #\${callIdInt} failed. Lost \${penalty} Cr.\`, 'error');
            }

            // 4. Remove call
            calls.splice(callIndex, 1);
            
            logEvent(\`Call #\${callIdInt} officially closed.\`, 'success');
            renderApp();
        }
        
        /**
         * Wrapper function to resolve an alert directly from the Zone panel.
         * Only possible if no unit was assigned (manual acknowledgement).
         */
        window.resolveAlert = (zoneId) => {
             showLoading(500);
             const call = calls.find(c => c.zone.id === zoneId);
             
             if (call && call.assignedUnit) {
                 showToast('Unit is currently assigned. Use "Resolve Call" button in Unit Panel.', 'warning');
                 return;
             }
             
             if (call) {
                 // Manual acknowledgement acts as a failure to dispatch, but clears the alert
                 closeCall(call.id, false);
             } else {
                 const zone = zones.find(z => z.id === zoneId);
                 if (zone && zone.status === 'Alert') {
                     zone.status = zone.armed ? 'Secure' : 'Disarmed';
                     logEvent(\`\u2705 Zone \${zoneId} manually secured.\`, 'success');
                     showToast(\`Zone \${zoneId} manually secured.\`, 'success');
                 }
             }
             renderApp();
        }
        
        /**
         * Wrapper function to resolve a call successfully (from the Unit panel).
         */
        window.resolveCall = (callId, fromUnit = false) => {
            if (fromUnit) {
                showLoading(600);
                closeCall(callId, true); // True = rewarded
            } else {
                 // Fallback for zone panel resolution if needed, though resolveAlert is preferred
                 closeCall(callId, false);
            }
        }


        /**
         * Dispatches an available unit to an active call.
         */
        window.dispatchUnit = (callId, unitId) => {
            showLoading(400);
            const call = calls.find(c => c.id === callId);
            const unit = units.find(u => u.id === unitId);

            if (!call || !unit) {
                showToast('Dispatch failed: Invalid Call or Unit ID.', 'error');
                logEvent(\`Dispatch failed: Invalid Call or Unit ID.\`, 'info');
                return;
            }
            
            if (unit.currentCallId !== null || unit.status !== 'Available') {
                 showToast('Unit is already busy or unavailable.', 'warning');
                 logEvent(\`Dispatch failed: Unit \${unitId} is already busy.\`, 'info');
                 return;
            }

            unit.status = 'Dispatched';
            unit.location = \`Call #\${callId}\`;
            unit.currentCallId = callId;
            call.assignedUnit = unitId;

            logEvent(\`\u27a1\ufe0f Unit \${unitId} (\${unit.name}) dispatched to Call #\${callId}.\`, 'dispatch');
            showToast(\`Unit \${unitId} dispatched to Call #\${callId}.\`, 'dispatch');
            renderApp();
        }
        
        /**
         * Allows the user to spend credits to recruit a new unit.
         */
        window.purchaseUnit = () => {
            const cost = 500;
            if (credits < cost) {
                showToast('Recruitment failed: Not enough credits (Need 500 Cr).', 'error');
                return;
            }
            
            showLoading(500);
            
            credits -= cost;
            const newUnitId = 'U-' + nextUnitId.toString().padStart(2, '0');
            nextUnitId++;
            
            const newUnit = {
                id: newUnitId, 
                name: \`Unit \${String.fromCharCode(65 + (nextUnitId - 2))}\`, // Assign names Alpha, Beta, Gamma...
                status: 'Available', 
                location: 'HQ Bay',
                currentCallId: null
            };
            
            units.push(newUnit);
            logEvent(\`New field unit \${newUnit.id} recruited for \${cost} Credits.\`, 'success');
            showToast(\`Successfully recruited \${newUnit.id}!\`, 'success');
            renderApp();
        }

        // --- Game Timer Loop ---
        let gameTickInterval = null;

        function startTimerTick() {
            if (gameTickInterval) clearInterval(gameTickInterval);

            // Tick every second
            gameTickInterval = setInterval(() => {
                const tickSpeed = difficultyScale[settings.difficulty];
                
                calls.forEach(call => {
                    // Reduce time remaining scaled by difficulty
                    call.secondsRemaining -= tickSpeed; 
                    
                    // Update the timer display directly to avoid full redraw every second
                    const timerElement = document.getElementById(\`call-timer-\${call.id}\`);
                    if (timerElement) {
                        const remaining = Math.max(0, call.secondsRemaining);
                        timerElement.textContent = formatTime(remaining);
                        
                        // Recolor based on time remaining ratio
                        const timerRatio = remaining / call.maxTime;
                        timerElement.className = 'text-sm';
                        if (timerRatio < 0.25) {
                            timerElement.classList.add('text-red-400', 'font-bold');
                        } else if (timerRatio < 0.5) {
                            timerElement.classList.add('text-yellow-400');
                        } else {
                            timerElement.classList.add('text-green-400');
                        }
                    }

                    // Check for failure condition
                    if (call.secondsRemaining <= 0) {
                        logEvent(\`Call #\${call.id} timed out. Failed to resolve in time.\`, 'alert');
                        closeCall(call.id, false); // False = not rewarded
                        renderApp(); // Force a full render after closing the call
                    }
                });
            }, 1000); // 1000ms = 1 second
        }

        // --- Settings Logic ---
        const settingsModal = document.getElementById('settings-modal');
        const settingsBtn = document.getElementById('settings-btn');
        const closeSettingsBtn = document.getElementById('close-settings-btn');
        const notifToggle = document.getElementById('notif-toggle');
        const apiKeyInput = document.getElementById('api-key');
        const difficultySelect = document.getElementById('difficulty-select');

        settingsBtn.onclick = () => settingsModal.classList.remove('hidden');
        closeSettingsBtn.onclick = () => settingsModal.classList.add('hidden');

        // Initialize settings UI
        notifToggle.checked = settings.notifications;
        apiKeyInput.value = settings.apiKey;
        difficultySelect.value = settings.difficulty;

        // Settings event listeners
        notifToggle.onchange = (e) => {
            settings.notifications = e.target.checked;
            logEvent(\`Audible Alerts \${settings.notifications ? 'enabled' : 'disabled'}.\`);
            showToast(\`Notifications \${settings.notifications ? 'Enabled' : 'Disabled'}.\`, 'info');
        };

        apiKeyInput.oninput = (e) => {
            settings.apiKey = e.target.value;
            showToast('API Key updated (Mocked).', 'info');
        };
        
        difficultySelect.onchange = (e) => {
            settings.difficulty = e.target.value;
            logEvent(\`Game Difficulty set to \${settings.difficulty.toUpperCase()}.\`, 'info');
            showToast(\`Difficulty set to \${settings.difficulty.toUpperCase()}. Timer speed adjusted.\`, 'warning');
            
            // Restart the timer with the new speed multiplier
            startTimerTick();
        };


        // --- Initialization ---

        function init() {
            showLoading(1500); // Simulate longer initial load
            logEvent('System startup complete. Ready for full dispatch operations.', 'info');
            
            // Set up initial unit numbering
            nextUnitId = units.length + 1;

            // Render initial state
            renderApp();
            
            // Start the game loop
            startTimerTick();
            
            // Simulate an initial alert and dispatch call for demonstration
            setTimeout(() => {
                simulateEvent(202, 'Alert'); // Loading Dock 1 Triggered (P2 Call)
            }, 2500);
            
            setTimeout(() => {
                simulateEvent(102, 'Alert'); // Server Room Entry (P1 Call)
            }, 5000);
        }

        init();
        // --- END OF EMBEDDED JAVASCRIPT LOGIC ---
    </script>
</body>
</html>
  `;

  return new Response(htmlContent, {
    headers: { 'content-type': 'text/html;charset=UTF-8' },
  });
}
