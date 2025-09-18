// متغيرات الحاسبة
let currentInput = '';
let previousInput = '';
let operator = '';
let shouldResetDisplay = false;

// تحويل الأرقام العربية إلى إنجليزية
const arabicToEnglish = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9'
};

// تحويل الأرقام الإنجليزية إلى عربية
const englishToArabic = {
    '0': '٠', '1': '١', '2': '٢', '3': '٣', '4': '٤',
    '5': '٥', '6': '٦', '7': '٧', '8': '٨', '9': '٩'
};

// تحويل النص من العربية إلى الإنجليزية
function arabicToEnglishText(text) {
    return text.replace(/[٠-٩]/g, function(match) {
        return arabicToEnglish[match];
    });
}

// تحويل النص من الإنجليزية إلى العربية
function englishToArabicText(text) {
    return text.replace(/[0-9]/g, function(match) {
        return englishToArabic[match];
    });
}

// تحديث الشاشة
function updateDisplay() {
    const expressionElement = document.getElementById('expression');
    const resultElement = document.getElementById('result');
    
    // عرض التعبير الحالي
    let displayExpression = '';
    if (previousInput) {
        displayExpression = previousInput;
        if (operator) {
            // عرض رمز العامل بالشكل العربي
            let operatorSymbol = operator;
            if (operator === '*') operatorSymbol = '×';
            if (operator === '/') operatorSymbol = '÷';
            displayExpression += ' ' + operatorSymbol;
            if (currentInput) {
                displayExpression += ' ' + currentInput;
            }
        }
    }
    
    expressionElement.textContent = displayExpression;
    resultElement.textContent = currentInput || '٠';
}

// إدخال رقم
function inputNumber(number) {
    if (shouldResetDisplay) {
        currentInput = '';
        shouldResetDisplay = false;
    }
    
    // منع إدخال أصفار متعددة في البداية
    if (currentInput === '٠' && number === '٠') {
        return;
    }
    
    // استبدال الصفر الأولي
    if (currentInput === '٠' && number !== '٠') {
        currentInput = number;
    } else {
        currentInput += number;
    }
    
    updateDisplay();
}

// إدخال عامل حسابي
function inputOperator(newOperator) {
    if (currentInput === '' && previousInput === '') {
        return;
    }
    
    // إذا كان هناك عملية سابقة، احسبها أولاً
    if (previousInput && operator && currentInput && !shouldResetDisplay) {
        calculate();
    }
    
    // تعيين العامل الجديد
    operator = newOperator;
    previousInput = currentInput || previousInput;
    currentInput = '';
    shouldResetDisplay = false;
    
    updateDisplay();
}

// إدخال النقطة العشرية
function inputDecimal() {
    if (shouldResetDisplay) {
        currentInput = '';
        shouldResetDisplay = false;
    }
    
    if (currentInput === '') {
        currentInput = '٠.';
    } else if (!currentInput.includes('.')) {
        currentInput += '.';
    }
    
    updateDisplay();
}

// حساب النتيجة
function calculate() {
    if (!previousInput || !operator) {
        return;
    }
    
    if (currentInput === '') {
        currentInput = previousInput;
    }
    
    try {
        // تحويل الأرقام إلى الإنجليزية للحساب
        const num1 = parseFloat(arabicToEnglishText(previousInput));
        const num2 = parseFloat(arabicToEnglishText(currentInput));
        
        let result;
        
        switch (operator) {
            case '+':
                result = num1 + num2;
                break;
            case '-':
                result = num1 - num2;
                break;
            case '*':
                result = num1 * num2;
                break;
            case '/':
                if (num2 === 0) {
                    throw new Error('لا يمكن القسمة على صفر');
                }
                result = num1 / num2;
                break;
            default:
                return;
        }
        
        // التحقق من صحة النتيجة
        if (!isFinite(result)) {
            throw new Error('نتيجة غير صحيحة');
        }
        
        // تقريب النتيجة إلى 10 خانات عشرية كحد أقصى
        if (result % 1 !== 0) {
            result = parseFloat(result.toFixed(10));
        }
        
        // تحويل النتيجة إلى عربية
        currentInput = englishToArabicText(result.toString());
        previousInput = '';
        operator = '';
        shouldResetDisplay = true;
        
    } catch (error) {
        currentInput = 'خطأ';
        previousInput = '';
        operator = '';
        shouldResetDisplay = true;
        
        // إضافة كلاس الخطأ للتصميم
        const resultElement = document.getElementById('result');
        resultElement.classList.add('error');
        
        // إزالة كلاس الخطأ بعد ثانيتين
        setTimeout(() => {
            resultElement.classList.remove('error');
            if (currentInput === 'خطأ') {
                currentInput = '٠';
                updateDisplay();
            }
        }, 2000);
    }
    
    updateDisplay();
}

// مسح كامل
function clearAll() {
    currentInput = '';
    previousInput = '';
    operator = '';
    shouldResetDisplay = false;
    updateDisplay();
    
    // إزالة كلاس الخطأ إن وجد
    const resultElement = document.getElementById('result');
    resultElement.classList.remove('error');
}

// حذف آخر رقم
function deleteLast() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '';
    }
    
    updateDisplay();
}

// دعم لوحة المفاتيح
document.addEventListener('keydown', function(event) {
    const key = event.key;
    
    // منع السلوك الافتراضي لبعض المفاتيح
    if (['Enter', 'Escape', 'Backspace', 'Delete'].includes(key) || 
        /[0-9+\-*/.=]/.test(key)) {
        event.preventDefault();
    }
    
    // معالجة الأرقام
    if (/[0-9]/.test(key)) {
        const arabicNumber = englishToArabic[key];
        inputNumber(arabicNumber);
    }
    
    // معالجة العمليات
    switch (key) {
        case '+':
            inputOperator('+');
            break;
        case '-':
            inputOperator('-');
            break;
        case '*':
            inputOperator('*');
            break;
        case '/':
            inputOperator('/');
            break;
        case '.':
            inputDecimal();
            break;
        case 'Enter':
        case '=':
            calculate();
            break;
        case 'Escape':
            clearAll();
            break;
        case 'Backspace':
        case 'Delete':
            deleteLast();
            break;
    }
});

// تأثير بصري عند الضغط على الأزرار بلوحة المفاتيح
document.addEventListener('keydown', function(event) {
    const key = event.key;
    let targetButton = null;
    
    // العثور على الزر المقابل
    if (/[0-9]/.test(key)) {
        targetButton = document.querySelector(`[data-key="${key}"]`);
    } else {
        switch (key) {
            case 'Enter':
                targetButton = document.querySelector('[data-key="Enter"]');
                break;
            case '+':
            case '-':
            case '*':
            case '/':
            case '.':
                targetButton = document.querySelector(`[data-key="${key}"]`);
                break;
        }
    }
    
    // إضافة تأثير بصري
    if (targetButton) {
        targetButton.style.transform = 'translateY(0)';
        targetButton.style.boxShadow = 'var(--shadow-xs)';
        
        setTimeout(() => {
            targetButton.style.transform = '';
            targetButton.style.boxShadow = '';
        }, 150);
    }
});

// تهيئة الحاسبة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    updateDisplay();
    
    // إضافة مستمع للنقر على الأزرار
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 100);
        });
    });
});

// تصدير الوظائف للاستخدام العام
window.calculator = {
    inputNumber,
    inputOperator,
    inputDecimal,
    calculate,
    clearAll,
    deleteLast,
    updateDisplay
};