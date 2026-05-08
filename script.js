// =================================================================
// E4 - Video AI Synopsis & Forensic Demo
// =================================================================

let DATA = {};
let activeFilterTab = 'person';
let activeResultTab = 'faces';
let activeWLTab = 'persons';

const TAB_TITLES = {
    dashboard: 'Tổng Quan',
    synopsis: 'Tóm Tắt Video',
    search: 'Tìm Kiếm Forensic',
    watchlist: 'Watchlist & Cảnh Báo',
    schedule: 'Lập Lịch & Nguồn',
    admin: 'Báo Cáo & Quản Trị',
    health: 'Giám Sát Hệ Thống'
};

fetch('data/mock_data.json')
    .then(r => r.json())
    .then(data => { DATA = data; init(); })
    .catch(err => console.error('[E4] Load failed:', err));

function init() {
    initTabs();
    renderLicense();
    renderDataSources();
    renderFormats();
    renderRecentActivity();
    renderSynopsisTimeline();
    renderJobs();
    renderFilters();
    renderQuickSearches();
    renderSearchResults();
    initFilterTabs();
    initResultsTabs();
    renderActiveAlerts();
    renderWatchlist();
    initWLTabs();
    renderSchedules();
    renderUsers();
    renderAuditLogs();
    renderWeeklyCharts();
    renderGPUs();
    renderModels();
}

function initTabs() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', e => {
            e.preventDefault();
            const tab = item.dataset.tab;
            document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.tab === tab));
            document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.id === `${tab}Tab`));
            document.getElementById('pageTitle').textContent = TAB_TITLES[tab] || '';
        });
    });
}

// ================== LICENSE ==================
function renderLicense() {
    const lic = DATA.license_info;
    if (!lic) return;
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('licenseKey', lic.license_key);
    set('licCon', `${lic.concurrent_processing_active} / ${lic.concurrent_processing}`);
    const tagsEl = document.getElementById('complianceTags');
    if (tagsEl) tagsEl.innerHTML = lic.compliance.map(c => `<span class="comp-tag">✓ ${c}</span>`).join('');
}

// ================== DATA SOURCES ==================
function renderDataSources() {
    const grid = document.getElementById('dataSourceGrid');
    if (!grid || !DATA.data_sources) return;
    grid.innerHTML = DATA.data_sources.map(s => `
        <div class="sensor-card" style="border-left-color:${s.color}">
            <div class="sensor-icon" style="background:${s.color}22;color:${s.color}">${s.icon}</div>
            <div class="sensor-body">
                <div class="sensor-name">${s.name}</div>
                <div class="sensor-from">⬅ ${s.from}</div>
                <div class="sensor-desc">${s.data}</div>
                <div class="sensor-proto">📡 ${s.protocol} • ${s.freq}</div>
                <div class="sensor-count">${s.count.toLocaleString()} đã index</div>
            </div>
        </div>
    `).join('');
}

function renderFormats() {
    const grid = document.getElementById('formatGrid');
    if (!grid || !DATA.supported_formats) return;
    grid.innerHTML = DATA.supported_formats.map(f => `
        <div class="format-card">
            <div class="format-icon">${f.icon}</div>
            <div class="format-ext">.${f.ext}</div>
            <div class="format-meta">Max: ${f.max_resolution}</div>
            <div class="format-meta">${f.codecs}</div>
        </div>
    `).join('');
}

function renderRecentActivity() {
    const list = document.getElementById('recentActivity');
    if (!list) return;
    const samples = [
        { time: '10:42', icon: '⚡', text: 'Synopsis SYN_001 hoàn tất - 8h → 12m 18s', tag: 'Synopsis' },
        { time: '10:38', icon: '🔍', text: 'Tìm kiếm "Xe máy Honda đen" - 8420 kết quả - 95ms', tag: 'Search' },
        { time: '10:35', icon: '🚨', text: 'Cảnh báo HIGH: WL_P_018 match 0.91 tại Cầu Long Biên', tag: 'Alert' },
        { time: '10:30', icon: '➕', text: 'Thêm watchlist WL_P_055 (mất tích trẻ em)', tag: 'Watchlist' },
        { time: '10:25', icon: '📅', text: 'Schedule SCH_002 trigger - LPR + Watchlist', tag: 'Schedule' },
        { time: '10:18', icon: '🚨', text: 'Cảnh báo MED: WL_V_023 match 0.83 - vi phạm cấm đường', tag: 'Alert' }
    ];
    list.innerHTML = samples.map(s => `
        <div class="activity-item">
            <span class="activity-time">${s.time}</span>
            <span class="activity-icon">${s.icon}</span>
            <span class="activity-text">${s.text}</span>
            <span class="activity-tag">${s.tag}</span>
        </div>
    `).join('');
}

// ================== TAB 2: SYNOPSIS ==================
function renderSynopsisTimeline() {
    const objects = document.getElementById('synopsisObjects');
    if (!objects) return;
    // 60 object markers along the synopsis timeline
    const arr = [];
    for (let i = 0; i < 60; i++) {
        const high = Math.random() > 0.6;
        arr.push(`<div class="tl-obj ${high ? 'high' : ''}"></div>`);
    }
    objects.innerHTML = arr.join('');
}

function renderJobs() {
    const grid = document.getElementById('jobsGrid');
    if (!grid || !DATA.synopsis_jobs) return;
    grid.innerHTML = DATA.synopsis_jobs.map(j => {
        let footer = '';
        if (j.status === 'completed') {
            footer = `<div class="job-stats"><span>${j.compression}× nén</span><span>${j.objects_detected} obj</span><span>${j.completed_at}</span></div>`;
        } else if (j.status === 'processing') {
            footer = `<div class="job-stats"><span>Đang xử lý: ${j.progress}%</span></div>
                <div class="job-progress"><div class="job-progress-fill" style="width:${j.progress}%"></div></div>`;
        } else {
            footer = `<div class="job-stats"><span>Hàng đợi #${j.queue_position}</span></div>`;
        }
        return `
            <div class="job-card ${j.status}">
                <div class="job-head">
                    <span class="job-thumb">${j.thumbnail}</span>
                    <span class="job-status ${j.status}">${j.status === 'completed' ? '✓ XONG' : j.status === 'processing' ? '⏳ XỬ LÝ' : '◷ HÀNG ĐỢI'}</span>
                </div>
                <div class="job-name">${j.name}</div>
                <div class="job-source">📡 ${j.source}</div>
                <div class="job-stats">
                    <span>📼 Gốc: <strong>${j.original_duration}</strong></span>
                    ${j.synopsis_duration !== '—' ? `<span>⚡ Synopsis: <strong>${j.synopsis_duration}</strong></span>` : ''}
                </div>
                ${footer}
            </div>
        `;
    }).join('');
}

// ================== TAB 3: SEARCH ==================
function renderFilters() {
    const personEl = document.getElementById('filterPerson');
    const vehicleEl = document.getElementById('filterVehicle');
    if (!personEl || !vehicleEl || !DATA.search_filters_demo) return;

    const renderGroup = (groups) => Object.entries(groups).map(([key, opts]) => `
        <div class="filter-section">
            <h5>${key}</h5>
            <div class="filter-options">
                ${opts.map((o, i) => `<span class="filter-opt ${i === 0 ? 'active' : ''}" onclick="this.classList.toggle('active')">${o}</span>`).join('')}
            </div>
        </div>
    `).join('');

    personEl.innerHTML = renderGroup(DATA.search_filters_demo.person_filters);
    vehicleEl.innerHTML = renderGroup(DATA.search_filters_demo.vehicle_filters);
}

function initFilterTabs() {
    document.querySelectorAll('.filter-tab').forEach(t => {
        t.addEventListener('click', () => {
            const target = t.dataset.target;
            document.querySelectorAll('.filter-tab').forEach(x => x.classList.toggle('active', x === t));
            document.querySelectorAll('.filter-content').forEach(c =>
                c.classList.toggle('active', c.id === `filter${target.charAt(0).toUpperCase()}${target.slice(1)}`)
            );
            activeFilterTab = target;
        });
    });
}

function renderQuickSearches() {
    const list = document.getElementById('quickSearchList');
    if (!list || !DATA.sample_searches) return;
    list.innerHTML = DATA.sample_searches.map(s => `
        <span class="quick-search" title="${s.filters} • ${s.results} kết quả">${s.name}</span>
    `).join('');
}

function initResultsTabs() {
    document.querySelectorAll('.results-tab').forEach(t => {
        t.addEventListener('click', () => {
            document.querySelectorAll('.results-tab').forEach(x => x.classList.toggle('active', x === t));
            activeResultTab = t.dataset.rt;
            renderSearchResults();
        });
    });
}

function renderSearchResults() {
    const grid = document.getElementById('searchResultsGrid');
    if (!grid) return;
    const items = activeResultTab === 'faces' ? (DATA.extracted_faces || []) : (DATA.extracted_plates || []);
    grid.innerHTML = items.map(item => {
        const isMatch = item.is_watchlisted;
        if (activeResultTab === 'faces') {
            return `
                <div class="result-card ${isMatch ? 'match' : ''}">
                    <div class="result-thumb">
                        <img src="data/pexels-tkirkgoz-11546501.jpg" alt="face"/>
                        <div class="result-overlay ${isMatch ? 'match' : ''}">${isMatch ? `🚨 ${(item.match_score * 100).toFixed(0)}%` : '👤 ' + item.id}</div>
                    </div>
                    <div class="result-info">
                        <div class="result-title">${item.gender} • ${item.age_range}</div>
                        <div class="result-meta">${item.camera}<br>${item.timestamp}</div>
                        <div class="result-attrs">
                            ${item.attrs.map(a => `<span class="result-attr">${a}</span>`).join('')}
                        </div>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="result-card ${isMatch ? 'match' : ''}">
                    <div class="result-thumb">
                        <img src="data/pexels-tkirkgoz-11546501.jpg" alt="plate"/>
                        <div class="result-overlay ${isMatch ? 'match' : ''}">${isMatch ? `🚨 ${(item.match_score * 100).toFixed(0)}%` : '🚗 LPR'}</div>
                    </div>
                    <div class="result-info">
                        <div class="result-title">${item.plate}</div>
                        <div class="result-meta">${item.vehicle_type} ${item.color}<br>${item.brand} • ${item.timestamp}</div>
                        <div class="result-attrs">
                            <span class="result-attr">${item.camera}</span>
                        </div>
                    </div>
                </div>
            `;
        }
    }).join('');
}

// ================== TAB 4: WATCHLIST & ALERTS ==================
function renderActiveAlerts() {
    const list = document.getElementById('activeAlertsList');
    if (!list || !DATA.alerts) return;
    list.innerHTML = DATA.alerts.map(a => `
        <div class="alert-card ${a.priority}">
            <div class="alert-thumb">
                <img src="data/pexels-tkirkgoz-11546501.jpg" alt="${a.id}"/>
            </div>
            <div class="alert-body">
                <div class="alert-head">
                    <span class="alert-title">${a.type === 'face' ? '👤' : '🚗'} ${a.watchlist_name}</span>
                    <span class="alert-prio ${a.priority}">${a.priority.toUpperCase()}</span>
                </div>
                <div class="alert-info">📍 ${a.location} • ${a.camera} ${a.plate ? `• Biển: ${a.plate}` : ''}</div>
                <div class="alert-meta">
                    <span>⏱ ${a.time}</span>
                    <span>Video: ${a.video_clip} @ ${a.thumbnail_time}</span>
                    <span>Trạng thái: <strong>${a.status === 'new' ? 'MỚI' : a.status === 'reviewed' ? 'Đã xem' : 'Đang điều tra'}</strong></span>
                </div>
            </div>
            <div class="alert-score">
                <div class="alert-score-num">${(a.match_score * 100).toFixed(0)}%</div>
                <div class="alert-score-label">Match Score</div>
            </div>
        </div>
    `).join('');
}

function initWLTabs() {
    document.querySelectorAll('.wl-tab').forEach(t => {
        t.addEventListener('click', () => {
            document.querySelectorAll('.wl-tab').forEach(x => x.classList.toggle('active', x === t));
            activeWLTab = t.dataset.wl;
            renderWatchlist();
        });
    });
}

function renderWatchlist() {
    const list = document.getElementById('watchlistContent');
    if (!list) return;
    const items = activeWLTab === 'persons' ? (DATA.watchlist_persons || []) : (DATA.watchlist_vehicles || []);
    list.innerHTML = items.map(w => `
        <div class="wl-item ${w.priority}">
            <div class="wl-head">
                <span class="wl-name">${activeWLTab === 'persons' ? '👤' : '🚗'} ${w.name || w.vehicle}</span>
                <span class="wl-cat">${w.category}</span>
            </div>
            <div class="wl-id">${w.id} ${w.plate ? `• Biển: ${w.plate}` : ''}</div>
            <div style="font-size:11px;color:var(--txt2);">${w.source}</div>
            <div class="wl-meta">
                <span>Threshold: <strong>${w.threshold}</strong></span>
                <span>Match hôm nay: <strong>${w.matches_today}</strong></span>
                <span>Tổng match: <strong>${w.total_matches}</strong></span>
                <span>Thêm: ${w.added_date}</span>
            </div>
        </div>
    `).join('');
}

// ================== TAB 5: SCHEDULES ==================
function renderSchedules() {
    const list = document.getElementById('schedulesList');
    if (!list || !DATA.schedules) return;
    list.innerHTML = DATA.schedules.map(s => `
        <div class="schedule-card ${s.enabled ? '' : 'disabled'}">
            <div class="sched-toggle ${s.enabled ? '' : 'off'}" onclick="this.classList.toggle('off')"></div>
            <div class="sched-body">
                <div class="sched-name">${s.name}</div>
                <div class="sched-mode">⚙️ ${s.mode}</div>
                <div class="sched-meta">
                    <span>📅 ${s.frequency}</span>
                    <span>⏰ ${s.time_range}</span>
                    <span>📷 ${s.cameras.length} camera</span>
                </div>
                <div class="sched-cameras">${s.cameras.slice(0, 3).join(', ')}${s.cameras.length > 3 ? ` +${s.cameras.length - 3}` : ''}</div>
            </div>
            <div class="sched-stats">
                <strong>${s.runs_count}</strong>
                <div>lần chạy</div>
                <div class="sched-next">${s.next_run}</div>
            </div>
        </div>
    `).join('');
}

// ================== TAB 6: ADMIN ==================
function renderUsers() {
    const tbody = document.getElementById('usersTbody');
    if (!tbody || !DATA.users) return;
    tbody.innerHTML = DATA.users.map(u => `
        <tr>
            <td><code>${u.username}</code></td>
            <td>${u.fullname}</td>
            <td><span class="role ${u.role}">${u.role}</span></td>
            <td>${u.last_login}</td>
            <td><strong>${u.actions_today}</strong> hành động</td>
            <td><button style="background:rgba(168,85,247,.2);color:var(--accent);border:1px solid var(--accent);padding:4px 10px;border-radius:4px;font-size:10px;cursor:pointer;">Sửa</button></td>
        </tr>
    `).join('');
}

function renderAuditLogs() {
    const tbody = document.getElementById('auditTbody');
    if (!tbody || !DATA.audit_logs) return;
    tbody.innerHTML = DATA.audit_logs.map(l => `
        <tr>
            <td><code>${l.time}</code></td>
            <td>${l.user}</td>
            <td>${l.action}</td>
            <td><code>${l.ip}</code></td>
            <td><span class="audit-result ${l.result}">${l.result === 'ok' ? '✓ OK' : '✕ Fail'}</span></td>
        </tr>
    `).join('');
}

function renderWeeklyCharts() {
    if (!DATA.stats_daily) return;
    const videoEl = document.getElementById('weeklyVideoChart');
    const alertEl = document.getElementById('weeklyAlertChart');
    const stats = DATA.stats_daily;

    if (videoEl) {
        const max = Math.max(...stats.videos_processed);
        videoEl.innerHTML = stats.videos_processed.map((v, i) => `
            <div class="wc-bar">
                <div class="wc-fill" style="height:${(v / max) * 100}%">${v}</div>
                <div class="wc-label">${stats.labels[i]}</div>
            </div>
        `).join('');
    }
    if (alertEl) {
        const max = Math.max(...stats.alerts_count);
        alertEl.innerHTML = stats.alerts_count.map((v, i) => `
            <div class="wc-bar">
                <div class="wc-fill alert" style="height:${(v / max) * 100}%">${v}</div>
                <div class="wc-label">${stats.labels[i]}</div>
            </div>
        `).join('');
    }
}

// ================== TAB 7: HEALTH ==================
function renderGPUs() {
    const grid = document.getElementById('gpuGrid');
    if (!grid || !DATA.gpu_stats) return;
    grid.innerHTML = DATA.gpu_stats.map(g => {
        const memPct = (g.memory_used / g.memory_total) * 100;
        const cls = g.usage_pct >= 85 ? 'danger' : g.usage_pct >= 70 ? 'warn' : '';
        return `
            <div class="gpu-card">
                <div class="gpu-head">
                    <span class="gpu-id">${g.id}</span>
                    <span class="gpu-conc">${g.concurrent} concurrent tasks</span>
                </div>
                <div class="gpu-model">🖥️ ${g.model} • ${g.vram}</div>
                <div class="gpu-bar-row"><span>GPU Usage</span><strong>${g.usage_pct}%</strong></div>
                <div class="gpu-bar"><div class="gpu-bar-fill ${cls}" style="width:${g.usage_pct}%"></div></div>
                <div class="gpu-bar-row"><span>VRAM</span><strong>${g.memory_used} / ${g.memory_total} GB</strong></div>
                <div class="gpu-bar"><div class="gpu-bar-fill" style="width:${memPct}%"></div></div>
                <div class="gpu-tasks">
                    ${g.tasks.map(t => `<span class="gpu-task">${t}</span>`).join('')}
                </div>
            </div>
        `;
    }).join('');
}

function renderModels() {
    const grid = document.getElementById('modelsGrid');
    if (!grid || !DATA.ai_models) return;
    grid.innerHTML = DATA.ai_models.map(m => `
        <div class="model-card">
            <div class="model-name">🧠 ${m.name}</div>
            <div class="model-task">${m.task}</div>
            <div class="model-stats">
                ${m.accuracy ? `<span>Accuracy: <strong>${m.accuracy}%</strong></span>` : ''}
                ${m.speed_fps ? `<span>Speed: <strong>${m.speed_fps} FPS</strong></span>` : ''}
                ${m.throughput ? `<span><strong>${m.throughput}</strong></span>` : ''}
                <span style="color:var(--txt2);">${m.gpu}</span>
            </div>
        </div>
    `).join('');
}
