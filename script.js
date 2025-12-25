// 할 일 목록 데이터
let todos = [];
let currentFilter = 'all';
let selectedDate = null;
let selectedTime = null;
let calendarVisible = false;
let timePickerVisible = false;
let currentMonth = null;
let currentYear = null;
let tempHour = null;
let tempMinute = null;

// 페이지 로드 시 저장된 할 일 불러오기
function loadTodos() {
    try {
        const savedTodos = localStorage.getItem('todos');
        if (savedTodos) {
            todos = JSON.parse(savedTodos);
            renderTodos();
        }
    } catch (error) {
        console.warn('localStorage 접근 불가:', error);
        // localStorage를 사용할 수 없는 경우에도 앱은 계속 작동
    }
}

// 할 일 목록 저장
function saveTodos() {
    try {
        localStorage.setItem('todos', JSON.stringify(todos));
    } catch (error) {
        console.warn('localStorage 저장 불가:', error);
        // 저장할 수 없어도 앱은 계속 작동 (새로고침 시 데이터는 손실될 수 있음)
    }
}

// 할 일 추가
function addTodo() {
    const todoInput = document.getElementById('todo-input');
    const inputText = todoInput.value.trim();
    
    if (inputText) {
        // 여러 줄로 구분된 할 일들을 배열로 분리
        const todoTexts = inputText.split('\n')
            .map(line => line.trim())
            .filter(line => line !== '');
        
        // 각 할 일을 추가
        todoTexts.forEach(todoText => {
            const newTodo = {
                id: Date.now() + Math.random(), // 고유 ID 생성
                text: todoText,
                completed: false,
                date: selectedDate,
                time: selectedTime
            };
            todos.push(newTodo);
        });
        
        saveTodos();
        renderTodos();
        todoInput.value = '';
        updateStats();
    }
}

// 할 일 삭제
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
    updateStats();
}

// 할 일 완료 상태 토글
function toggleTodo(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    saveTodos();
    renderTodos();
    updateStats();
}

// 할 일 목록 렌더링
function renderTodos() {
    const todoList = document.getElementById('todo-list');
    todoList.innerHTML = '';
    
    const filteredTodos = getFilteredTodos();
    
    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        if (todo.completed) {
            li.classList.add('completed');
        }
        
        const dateTimeInfo = todo.date || todo.time 
            ? `<div class="todo-datetime">${formatDateTime(todo.date, todo.time)}</div>` 
            : '';
        
        li.innerHTML = `
            <div class="todo-content">
                <input 
                    type="checkbox" 
                    class="todo-checkbox" 
                    ${todo.completed ? 'checked' : ''}
                    data-id="${todo.id}"
                >
                <div class="todo-text-wrapper">
                    <span class="todo-text">${escapeHtml(todo.text)}</span>
                    ${dateTimeInfo}
                </div>
            </div>
            <div class="todo-actions">
                <button class="delete-btn" data-id="${todo.id}">삭제</button>
            </div>
        `;
        
        todoList.appendChild(li);
    });
}

// HTML 이스케이프 처리
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 필터링된 할 일 목록 가져오기
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// 전체 할 일 보기
function showAllTodos() {
    currentFilter = 'all';
    updateFilterButtons();
    renderTodos();
}

// 진행중인 할 일만 필터링
function filterActiveTodos() {
    currentFilter = 'active';
    updateFilterButtons();
    renderTodos();
}

// 완료된 할 일만 필터링
function filterCompletedTodos() {
    currentFilter = 'completed';
    updateFilterButtons();
    renderTodos();
}

// 필터 버튼 상태 업데이트
function updateFilterButtons() {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    const filterMap = {
        'all': 'filter-all-btn',
        'active': 'filter-active-btn',
        'completed': 'filter-completed-btn'
    };
    
    const activeBtn = document.getElementById(filterMap[currentFilter]);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
}

// 통계 업데이트
function updateStats() {
    const todoCount = document.getElementById('todo-count');
    const activeCount = todos.filter(todo => !todo.completed).length;
    const totalCount = todos.length;
    
    if (totalCount === 0) {
        todoCount.textContent = '할 일이 없습니다';
    } else {
        todoCount.textContent = `진행중: ${activeCount}개 / 전체: ${totalCount}개`;
    }
}

// 날짜/시간 포맷팅
function formatDateTime(date, time) {
    let result = '';
    if (date) {
        result += date;
    }
    if (time) {
        if (result) result += ' ';
        result += time;
    }
    return result;
}

// 달력 토글
function toggleCalendar() {
    calendarVisible = !calendarVisible;
    const calendar = document.getElementById('calendar');
    if (calendarVisible) {
        calendar.classList.remove('hidden');
        timePickerVisible = false;
        document.getElementById('time-picker').classList.add('hidden');
        renderCalendar();
    } else {
        calendar.classList.add('hidden');
    }
}

// 시계 토글
function toggleTimePicker() {
    timePickerVisible = !timePickerVisible;
    const timePicker = document.getElementById('time-picker');
    if (timePickerVisible) {
        timePicker.classList.remove('hidden');
        calendarVisible = false;
        document.getElementById('calendar').classList.add('hidden');
        renderTimePicker();
    } else {
        timePicker.classList.add('hidden');
    }
}

// 달력 렌더링
function renderCalendar() {
    const calendar = document.getElementById('calendar');
    const today = new Date();
    
    if (currentMonth === null) {
        currentMonth = today.getMonth();
    }
    if (currentYear === null) {
        currentYear = today.getFullYear();
    }
    
    function updateCalendar() {
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        
        const monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
        const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
        
        let html = `
            <div class="calendar-header">
                <button class="calendar-nav calendar-prev">‹</button>
                <span class="calendar-month-year">${currentYear}년 ${monthNames[currentMonth]}</span>
                <button class="calendar-nav calendar-next">›</button>
            </div>
            <div class="calendar-weekdays">
                ${dayNames.map(day => `<div class="calendar-weekday">${day}</div>`).join('')}
            </div>
            <div class="calendar-days">
        `;
        
        // 빈 칸 추가
        for (let i = 0; i < firstDay; i++) {
            html += '<div class="calendar-day empty"></div>';
        }
        
        // 날짜 추가
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isToday = currentYear === today.getFullYear() && currentMonth === today.getMonth() && day === today.getDate();
            const isSelected = selectedDate === dateStr;
            html += `<div class="calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}" data-date="${dateStr}">${day}</div>`;
        }
        
        html += '</div></div>';
        calendar.innerHTML = html;
        
        // 달력 네비게이션 이벤트 리스너
        const prevBtn = calendar.querySelector('.calendar-prev');
        const nextBtn = calendar.querySelector('.calendar-next');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', function() {
                currentMonth--;
                if (currentMonth < 0) {
                    currentMonth = 11;
                    currentYear--;
                }
                updateCalendar();
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', function() {
                currentMonth++;
                if (currentMonth > 11) {
                    currentMonth = 0;
                    currentYear++;
                }
                updateCalendar();
            });
        }
        
        // 날짜 선택 이벤트 리스너
        const dayElements = calendar.querySelectorAll('.calendar-day:not(.empty)');
        dayElements.forEach(dayEl => {
            dayEl.addEventListener('click', function() {
                const dateStr = this.getAttribute('data-date');
                selectDate(dateStr);
            });
        });
    }
    
    updateCalendar();
}

// 날짜 선택
function selectDate(dateStr) {
    selectedDate = dateStr;
    const dateDisplay = document.getElementById('date-display');
    const date = new Date(dateStr);
    const monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
    dateDisplay.value = `${date.getFullYear()}년 ${monthNames[date.getMonth()]} ${date.getDate()}일`;
    calendarVisible = false;
    document.getElementById('calendar').classList.add('hidden');
}

// 시계 렌더링
function renderTimePicker() {
    const timePicker = document.getElementById('time-picker');
    const hours = Array.from({length: 24}, (_, i) => i);
    const minutes = Array.from({length: 60}, (_, i) => i);
    
    let html = `
        <div class="time-picker-header">시간 선택</div>
        <div class="time-picker-content">
            <div class="time-column">
                <div class="time-label">시</div>
                <div class="time-scroll" id="hours-scroll">
                    ${hours.map(h => `<div class="time-option" data-hour="${h}">${String(h).padStart(2, '0')}</div>`).join('')}
                </div>
            </div>
            <div class="time-column">
                <div class="time-label">분</div>
                <div class="time-scroll" id="minutes-scroll">
                    ${minutes.map(m => `<div class="time-option" data-minute="${m}">${String(m).padStart(2, '0')}</div>`).join('')}
                </div>
            </div>
        </div>
        <div class="time-picker-footer">
            <button class="time-confirm-btn">확인</button>
            <button class="time-clear-btn">초기화</button>
        </div>
    `;
    
    timePicker.innerHTML = html;
    
    tempHour = null;
    tempMinute = null;
    
    // 시간 선택 이벤트 리스너
    setTimeout(() => {
        const hourElements = document.querySelectorAll('#hours-scroll .time-option');
        hourElements.forEach(el => {
            el.addEventListener('click', function() {
                const hour = parseInt(this.getAttribute('data-hour'));
                tempHour = hour;
                hourElements.forEach(elem => elem.classList.remove('selected'));
                this.classList.add('selected');
            });
        });
        
        const minuteElements = document.querySelectorAll('#minutes-scroll .time-option');
        minuteElements.forEach(el => {
            el.addEventListener('click', function() {
                const minute = parseInt(this.getAttribute('data-minute'));
                tempMinute = minute;
                minuteElements.forEach(elem => elem.classList.remove('selected'));
                this.classList.add('selected');
            });
        });
        
        // 확인 버튼
        const confirmBtn = timePicker.querySelector('.time-confirm-btn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', function() {
                if (tempHour !== null && tempMinute !== null) {
                    selectedTime = `${String(tempHour).padStart(2, '0')}:${String(tempMinute).padStart(2, '0')}`;
                    const timeDisplay = document.getElementById('time-display');
                    timeDisplay.value = selectedTime;
                    timePickerVisible = false;
                    document.getElementById('time-picker').classList.add('hidden');
                }
            });
        }
        
        // 초기화 버튼
        const clearBtn = timePicker.querySelector('.time-clear-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', function() {
                selectedTime = null;
                tempHour = null;
                tempMinute = null;
                document.getElementById('time-display').value = '';
                document.querySelectorAll('.time-option').forEach(el => {
                    el.classList.remove('selected');
                });
            });
        }
    }, 0);
}

// 컨테이너 토글 (배경 클릭 시)
function toggleContainer() {
    const container = document.querySelector('.container');
    container.classList.toggle('hidden-container');
}

// 초기화
document.addEventListener('DOMContentLoaded', function() {
    loadTodos();
    updateStats();
    updateFilterButtons();
    
    // 추가 버튼 이벤트 리스너
    const addBtn = document.getElementById('add-todo-btn');
    if (addBtn) {
        addBtn.addEventListener('click', addTodo);
    }
    
    // Enter 키로 할 일 추가
    const todoInput = document.getElementById('todo-input');
    if (todoInput) {
        todoInput.addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.key === 'Enter') {
                addTodo();
            }
        });
    }
    
    // 필터 버튼 이벤트 리스너
    const filterAllBtn = document.getElementById('filter-all-btn');
    if (filterAllBtn) {
        filterAllBtn.addEventListener('click', showAllTodos);
    }
    
    const filterActiveBtn = document.getElementById('filter-active-btn');
    if (filterActiveBtn) {
        filterActiveBtn.addEventListener('click', filterActiveTodos);
    }
    
    const filterCompletedBtn = document.getElementById('filter-completed-btn');
    if (filterCompletedBtn) {
        filterCompletedBtn.addEventListener('click', filterCompletedTodos);
    }
    
    // 날짜 선택 이벤트 리스너
    const dateDisplay = document.getElementById('date-display');
    if (dateDisplay) {
        dateDisplay.addEventListener('click', toggleCalendar);
    }
    
    // 시간 선택 이벤트 리스너
    const timeDisplay = document.getElementById('time-display');
    if (timeDisplay) {
        timeDisplay.addEventListener('click', toggleTimePicker);
    }
    
    // 외부 클릭 시 달력/시계 닫기
    document.addEventListener('click', function(event) {
        const calendar = document.getElementById('calendar');
        const timePicker = document.getElementById('time-picker');
        
        if (calendarVisible && calendar && !calendar.contains(event.target) && event.target !== dateDisplay) {
            calendar.classList.add('hidden');
            calendarVisible = false;
        }
        
        if (timePickerVisible && timePicker && !timePicker.contains(event.target) && event.target !== timeDisplay) {
            timePicker.classList.add('hidden');
            timePickerVisible = false;
        }
    });
    
    // 배경 클릭 시 컨테이너 숨기기
    document.body.addEventListener('click', function(event) {
        if (event.target === document.body) {
            toggleContainer();
        }
    });
    
    // 컨테이너 클릭 시 전파 중단
    const container = document.querySelector('.container');
    if (container) {
        container.addEventListener('click', function(event) {
            event.stopPropagation();
        });
    }
    
    // 이벤트 위임: todo-list의 체크박스와 삭제 버튼
    const todoList = document.getElementById('todo-list');
    if (todoList) {
        todoList.addEventListener('change', function(event) {
            if (event.target.classList.contains('todo-checkbox')) {
                const id = parseFloat(event.target.getAttribute('data-id'));
                toggleTodo(id);
            }
        });
        
        todoList.addEventListener('click', function(event) {
            if (event.target.classList.contains('delete-btn')) {
                const id = parseFloat(event.target.getAttribute('data-id'));
                deleteTodo(id);
            }
        });
    }
});
