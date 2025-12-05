// EMA 2026 Form - Common JavaScript

// ==================== 전역 변수 ====================
const STORAGE_KEY = 'ema2026_form_data';
const TOTAL_PAGES = 13; // Page 0 ~ Page 12

// ==================== 데이터 관리 ====================

/**
 * LocalStorage에서 폼 데이터 불러오기
 */
function loadFormData() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : {};
    } catch (e) {
        console.error('데이터 로드 실패:', e);
        return {};
    }
}

/**
 * LocalStorage에 폼 데이터 저장
 */
function saveFormData(data) {
    try {
        const existing = loadFormData();
        const merged = { ...existing, ...data };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        showSaveIndicator();
        return true;
    } catch (e) {
        console.error('데이터 저장 실패:', e);
        return false;
    }
}

/**
 * 특정 페이지 데이터만 저장
 */
function savePageData(pageNum) {
    const form = document.querySelector('form');
    if (!form) return;

    const formData = new FormData(form);
    const pageData = {};

    formData.forEach((value, key) => {
        if (pageData[key]) {
            // 다중 선택 (체크박스 등)
            if (Array.isArray(pageData[key])) {
                pageData[key].push(value);
            } else {
                pageData[key] = [pageData[key], value];
            }
        } else {
            pageData[key] = value;
        }
    });

    const data = loadFormData();
    data[`page${pageNum}`] = pageData;
    saveFormData(data);
}

/**
 * 페이지 데이터 복원
 */
function restorePageData(pageNum) {
    const data = loadFormData();
    const pageData = data[`page${pageNum}`];

    if (!pageData) return;

    Object.entries(pageData).forEach(([key, value]) => {
        const elements = document.querySelectorAll(`[name="${key}"]`);

        elements.forEach(el => {
            if (el.type === 'checkbox' || el.type === 'radio') {
                if (Array.isArray(value)) {
                    el.checked = value.includes(el.value);
                } else {
                    el.checked = el.value === value;
                }
            } else if (el.tagName === 'SELECT') {
                el.value = value;
            } else {
                el.value = value;
            }
        });
    });
}

/**
 * 전체 데이터 초기화
 */
function clearAllData() {
    if (confirm('모든 입력 데이터를 삭제하시겠습니까?')) {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    }
}

// ==================== 진행률 표시 ====================

/**
 * 진행률 바 업데이트
 */
function updateProgressBar(currentPage) {
    const progressFill = document.querySelector('.progress-bar-fill');
    if (progressFill) {
        const progress = ((currentPage + 1) / TOTAL_PAGES) * 100;
        progressFill.style.width = `${progress}%`;
    }
}

/**
 * 페이지 인디케이터 업데이트
 */
function updatePageIndicator(currentPage) {
    const dots = document.querySelectorAll('.page-dot');
    const data = loadFormData();

    dots.forEach((dot, index) => {
        dot.classList.remove('active', 'completed');

        if (index === currentPage) {
            dot.classList.add('active');
        } else if (data[`page${index}`]) {
            dot.classList.add('completed');
        }
    });
}

// ==================== 네비게이션 ====================

/**
 * 다음 페이지로 이동
 */
function goToNextPage(currentPage) {
    // 현재 페이지 데이터 저장
    savePageData(currentPage);

    // 다음 페이지로 이동 (필수 검증 없이 자유롭게 이동)
    const nextPage = getNextPageUrl(currentPage);
    if (nextPage) {
        window.location.href = nextPage;
    }
    return true;
}

/**
 * 이전 페이지로 이동
 */
function goToPrevPage(currentPage) {
    savePageData(currentPage);
    const prevPage = getPrevPageUrl(currentPage);
    if (prevPage) {
        window.location.href = prevPage;
    }
}

/**
 * 특정 페이지로 이동
 */
function goToPage(pageNum) {
    const currentPage = getCurrentPage();
    if (currentPage !== null) {
        savePageData(currentPage);
    }

    const pageUrl = getPageUrl(pageNum);
    if (pageUrl) {
        window.location.href = pageUrl;
    }
}

/**
 * 현재 페이지 번호 가져오기
 */
function getCurrentPage() {
    const path = window.location.pathname;
    const filename = path.split('/').pop();

    if (filename === 'index.html' || filename === '') {
        return 0;
    }

    const match = filename.match(/page(\d+)\.html/);
    return match ? parseInt(match[1]) : null;
}

/**
 * 페이지 URL 가져오기
 */
function getPageUrl(pageNum) {
    if (pageNum === 0) return 'index.html';
    if (pageNum >= 1 && pageNum <= 12) return `page${pageNum}.html`;
    return null;
}

function getNextPageUrl(currentPage) {
    return getPageUrl(currentPage + 1);
}

function getPrevPageUrl(currentPage) {
    return getPageUrl(currentPage - 1);
}

// ==================== 폼 검증 ====================

/**
 * 필수 항목 검증
 */
function validateRequiredFields() {
    const requiredFields = document.querySelectorAll('[required]');
    let isValid = true;
    let firstInvalid = null;

    requiredFields.forEach(field => {
        const value = field.value.trim();
        const formGroup = field.closest('.form-group');

        if (!value) {
            isValid = false;
            field.classList.add('invalid');
            if (formGroup) {
                formGroup.classList.add('has-error');
            }
            if (!firstInvalid) {
                firstInvalid = field;
            }
        } else {
            field.classList.remove('invalid');
            if (formGroup) {
                formGroup.classList.remove('has-error');
            }
        }
    });

    if (!isValid && firstInvalid) {
        firstInvalid.focus();
        showAlert('필수 항목을 입력해주세요.', 'warning');
    }

    return isValid;
}

/**
 * 이메일 형식 검증
 */
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * 전화번호 형식 검증
 */
function validatePhone(phone) {
    const re = /^[\d-]+$/;
    return re.test(phone);
}

// ==================== 동적 테이블 ====================

/**
 * 테이블에 행 추가
 */
function addTableRow(tableId, template) {
    const table = document.getElementById(tableId);
    if (!table) return;

    const tbody = table.querySelector('tbody');
    const rowCount = tbody.querySelectorAll('tr').length;

    // 최대 행 수 체크
    const maxRows = parseInt(table.dataset.maxRows) || 100;
    if (rowCount >= maxRows) {
        showAlert(`최대 ${maxRows}개까지 추가할 수 있습니다.`, 'warning');
        return;
    }

    const newRow = document.createElement('tr');
    newRow.innerHTML = template.replace(/{index}/g, rowCount + 1);
    tbody.appendChild(newRow);

    // 새 행의 첫 번째 input에 포커스
    const firstInput = newRow.querySelector('input, select, textarea');
    if (firstInput) {
        firstInput.focus();
    }
}

/**
 * 테이블에서 행 삭제
 */
function removeTableRow(button) {
    const row = button.closest('tr');
    if (row) {
        row.remove();
        reindexTableRows(row.closest('table'));
    }
}

/**
 * 테이블 행 번호 재정렬
 */
function reindexTableRows(table) {
    if (!table) return;

    const rows = table.querySelectorAll('tbody tr');
    rows.forEach((row, index) => {
        const indexCell = row.querySelector('.row-index');
        if (indexCell) {
            indexCell.textContent = index + 1;
        }

        // input name 재정렬
        row.querySelectorAll('input, select, textarea').forEach(input => {
            const name = input.getAttribute('name');
            if (name) {
                input.setAttribute('name', name.replace(/\[\d+\]/, `[${index}]`));
            }
        });
    });
}

// ==================== 파일 업로드 ====================

/**
 * 파일 업로드 처리
 */
function handleFileUpload(input, previewContainer) {
    const files = input.files;
    const preview = document.getElementById(previewContainer);

    if (!preview) return;

    preview.innerHTML = '';

    Array.from(files).forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-preview';
        fileItem.innerHTML = `
            <span class="file-preview-name">${file.name}</span>
            <span class="file-preview-size">(${formatFileSize(file.size)})</span>
            <span class="file-preview-remove" onclick="removeFile(this, '${input.id}')">&times;</span>
        `;
        preview.appendChild(fileItem);
    });
}

/**
 * 파일 삭제
 */
function removeFile(button, inputId) {
    const input = document.getElementById(inputId);
    if (input) {
        input.value = '';
    }
    button.closest('.file-preview').remove();
}

/**
 * 파일 크기 포맷
 */
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// ==================== 글자 수 카운터 ====================

/**
 * 글자 수 카운터 초기화
 */
function initCharCounter(textarea, maxLength) {
    const counter = document.createElement('div');
    counter.className = 'char-counter';
    counter.innerHTML = `<span class="current">0</span> / ${maxLength}`;

    textarea.parentNode.appendChild(counter);

    textarea.addEventListener('input', () => {
        updateCharCounter(textarea, counter, maxLength);
    });

    // 초기값 업데이트
    updateCharCounter(textarea, counter, maxLength);
}

/**
 * 글자 수 업데이트
 */
function updateCharCounter(textarea, counter, maxLength) {
    const currentLength = textarea.value.length;
    const currentSpan = counter.querySelector('.current');

    currentSpan.textContent = currentLength;

    counter.classList.remove('warning', 'error');

    if (currentLength > maxLength) {
        counter.classList.add('error');
    } else if (currentLength > maxLength * 0.9) {
        counter.classList.add('warning');
    }
}

// ==================== 자동 계산 ====================

/**
 * 합계 자동 계산
 */
function calculateSum(inputs, outputId) {
    let sum = 0;
    inputs.forEach(input => {
        const value = parseFloat(input.value.replace(/,/g, '')) || 0;
        sum += value;
    });

    const output = document.getElementById(outputId);
    if (output) {
        output.value = formatNumber(sum);
    }
    return sum;
}

/**
 * 숫자 포맷 (천단위 쉼표)
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * 숫자 입력 포맷팅
 */
function formatNumberInput(input) {
    let value = input.value.replace(/[^\d-]/g, '');
    if (value) {
        const num = parseInt(value);
        input.value = formatNumber(num);
    }
}

// ==================== 알림 & UI ====================

/**
 * 알림 표시
 */
function showAlert(message, type = 'info') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    const container = document.querySelector('.container');
    if (container) {
        container.insertBefore(alert, container.firstChild);

        setTimeout(() => {
            alert.remove();
        }, 3000);
    }
}

/**
 * 저장 인디케이터 표시
 */
function showSaveIndicator() {
    let indicator = document.getElementById('save-indicator');

    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'save-indicator';
        indicator.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--success-color, #16a34a);
            color: white;
            padding: 8px 16px;
            border-radius: 4px;
            font-size: 14px;
            opacity: 0;
            transition: opacity 0.3s;
            z-index: 1000;
        `;
        indicator.textContent = '저장됨';
        document.body.appendChild(indicator);
    }

    indicator.style.opacity = '1';

    setTimeout(() => {
        indicator.style.opacity = '0';
    }, 1500);
}

// ==================== 모달 ====================

/**
 * 모달 열기
 */
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

/**
 * 모달 닫기
 */
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ==================== SDG 선택 ====================

/**
 * SDG 항목 토글
 */
function toggleSDG(element) {
    element.classList.toggle('selected');

    const hiddenInput = document.getElementById('selected-sdgs');
    if (hiddenInput) {
        const selected = document.querySelectorAll('.sdg-item.selected');
        const values = Array.from(selected).map(el => el.dataset.value);
        hiddenInput.value = values.join(',');
    }
}

// ==================== 스테이지 선택 (Page 0) ====================

/**
 * 스테이지 선택 처리
 */
function selectStage(stage) {
    // 기존 선택 제거
    document.querySelectorAll('.stage-card').forEach(card => {
        card.classList.remove('selected');
    });

    // 새 선택 적용
    const selectedCard = document.querySelector(`[data-stage="${stage}"]`);
    if (selectedCard) {
        selectedCard.classList.add('selected');
    }

    // hidden input 업데이트
    const stageInput = document.getElementById('selected-stage');
    if (stageInput) {
        stageInput.value = stage;
    }

    // 다음 버튼 활성화
    const nextBtn = document.getElementById('next-btn');
    if (nextBtn) {
        nextBtn.disabled = false;
    }
}

// ==================== 조건부 필드 ====================

/**
 * 조건부 필드 토글
 */
function toggleConditionalField(checkbox, targetId) {
    const target = document.getElementById(targetId);
    if (target) {
        if (checkbox.checked) {
            target.classList.remove('hidden');
            target.querySelectorAll('input, select, textarea').forEach(el => {
                el.disabled = false;
            });
        } else {
            target.classList.add('hidden');
            target.querySelectorAll('input, select, textarea').forEach(el => {
                el.disabled = true;
                el.value = '';
            });
        }
    }
}

// ==================== 초기화 ====================

/**
 * 페이지 초기화
 */
function initPage() {
    const currentPage = getCurrentPage();

    if (currentPage !== null) {
        // 진행률 업데이트
        updateProgressBar(currentPage);
        updatePageIndicator(currentPage);

        // 저장된 데이터 복원
        restorePageData(currentPage);
    }

    // 자동 저장 (30초마다)
    setInterval(() => {
        if (currentPage !== null) {
            savePageData(currentPage);
        }
    }, 30000);

    // 페이지 떠날 때 저장
    window.addEventListener('beforeunload', () => {
        if (currentPage !== null) {
            savePageData(currentPage);
        }
    });

    // 글자 수 카운터 초기화
    document.querySelectorAll('[data-max-length]').forEach(textarea => {
        const maxLength = parseInt(textarea.dataset.maxLength);
        initCharCounter(textarea, maxLength);
    });

    // 숫자 입력 포맷팅
    document.querySelectorAll('.number-input').forEach(input => {
        input.addEventListener('blur', () => formatNumberInput(input));
    });
}

// DOM 로드 시 초기화
document.addEventListener('DOMContentLoaded', initPage);
