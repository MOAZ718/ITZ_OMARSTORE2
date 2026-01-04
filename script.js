function selectPack(robux) {
    localStorage.setItem("robux", robux);
    document.getElementById("packCards").classList.add("hidden");
    document.getElementById("orderForm").classList.remove("hidden");
    
    // حساب الكوينز بناء على الباقة المختارة
    let coins = 0;
    switch(robux) {
        case 125: coins = 40; break;
        case 250: coins = 80; break;
        case 500: coins = 160; break;
        case 750: coins = 240; break;
        case 1000: coins = 360; break;
        default: coins = (robux / 125) * 40;
    }
    
    document.getElementById("packInfo").innerHTML = `
        <strong>الباقة المختارة:</strong> ${robux} Robux<br>
        <strong>السعر:</strong> ${coins} Coins<br>
        <strong>طريقة الدفع:</strong> فودافون كاش أو اورنچ كاش<br>
        <strong>رقم التحويل:</strong> ${PHONE_NUMBER}<br>
        <strong>الاسم:</strong> عمر محمد<br><br>
        <span style="color:#ffd369; font-size:0.9rem">
        ⚠️ بعد التحويل، احفظ إيصال الدفع أو خذ سكرين شوت للإيصال
        </span>
    `;
}

// تعريف متغيرات عامة
const PHONE_NUMBER = "01287754157";

function sendOrder() {
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    let robux = localStorage.getItem("robux");
    
    let user = document.getElementById("username").value.trim();
    let contact = document.getElementById("contact").value.trim();
    let paymentMethod = document.getElementById("payment-method").value;
    let note = document.getElementById("transaction-note") ? document.getElementById("transaction-note").value.trim() : "";
    
    // التحقق من البيانات
    if (!user || !contact || !paymentMethod) {
        showMessage("❌ يرجى إكمال جميع البيانات المطلوبة", "error");
        return;
    }
    
    // حساب الكوينز بناء على الباقة
    let coins = 0;
    switch(parseInt(robux)) {
        case 125: coins = 40; break;
        case 250: coins = 80; break;
        case 500: coins = 160; break;
        case 750: coins = 240; break;
        case 1000: coins = 360; break;
        default: coins = (robux / 125) * 40;
    }
    
    // إضافة الطلب
    let newOrder = {
        id: Date.now(),
        user: user,
        robux: robux,
        coins: coins,
        contact: contact,
        paymentMethod: paymentMethod,
        note: note,
        status: "قيد الانتظار",
        date: new Date().toLocaleString('ar-EG'),
        timestamp: Date.now()
    };
    
    orders.push(newOrder);
    localStorage.setItem("orders", JSON.stringify(orders));
    
    // إظهار رسالة النجاح
    showMessage(`
        ✅ تم إرسال طلبك بنجاح!<br>
        سنتصل بك على الرقم ${contact} خلال 24 ساعة.<br>
        <small>رقم طلبك: #${newOrder.id.toString().slice(-6)}</small>
    `, "success");
    
    // تفريغ الحقول بعد 3 ثواني
    setTimeout(() => {
        document.getElementById("username").value = "";
        document.getElementById("contact").value = "";
        if(document.getElementById("payment-method")) document.getElementById("payment-method").value = "";
        if(document.getElementById("transaction-note")) document.getElementById("transaction-note").value = "";
        
        // العودة للباقات بعد 4 ثواني
        setTimeout(() => {
            goBackToPacks();
        }, 1000);
    }, 3000);
}

function showMessage(text, type) {
    let msg = document.getElementById("msg");
    msg.innerHTML = text;
    msg.className = "message " + type;
    msg.style.display = "block";
    
    // إخفاء الرسالة بعد 5 ثواني
    if(type === "success") {
        setTimeout(() => {
            msg.style.display = "none";
        }, 5000);
    }
}

function goBackToPacks() {
    document.getElementById("orderForm").classList.add("hidden");
    document.getElementById("packCards").classList.remove("hidden");
    document.getElementById("msg").style.display = "none";
}

function toggleAdmin() {
    document.getElementById("adminPanel").classList.toggle("hidden");
}

function loginAdmin() {
    let password = document.getElementById("adminPass").value;
    if(password === ADMIN_PASSWORD) {
        document.getElementById("adminArea").classList.remove("hidden");
        document.getElementById("loginSection").classList.add("hidden");
        loadOrders();
        updateStats();
    } else {
        alert("❌ كلمة المرور غير صحيحة");
        document.getElementById("adminPass").value = "";
    }
}

function logoutAdmin() {
    document.getElementById("adminPanel").classList.add("hidden");
    document.getElementById("adminArea").classList.add("hidden");
    document.getElementById("loginSection").classList.remove("hidden");
    document.getElementById("adminPass").value = "";
}

function loadOrders() {
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    let tbody = document.getElementById("ordersBody");
    tbody.innerHTML = "";
    
    // ترتيب الطلبات من الأحدث إلى الأقدم
    orders.sort((a, b) => b.timestamp - a.timestamp);
    
    orders.forEach((order, index) => {
        let row = document.createElement("tr");
        
        // تحديد لون الصف بناء على الحالة
        let rowClass = "";
        if(order.status === "مكتمل") rowClass = "completed-row";
        else if(order.status === "ملغي") rowClass = "cancelled-row";
        
        row.className = rowClass;
        
        // عرض طريقة الدفع بشكل أفضل
        let paymentText = order.paymentMethod;
        if(order.paymentMethod === "vodafone") paymentText = "فودافون كاش";
        else if(order.paymentMethod === "orange") paymentText = "اورنچ كاش";
        else if(order.paymentMethod === "bank") paymentText = "تحويل بنكي";
        
        row.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${order.user}</strong></td>
            <td>${order.robux}</td>
            <td>${order.coins}</td>
            <td>${order.contact}</td>
            <td>${paymentText}</td>
            <td>
                <select onchange="updateStatus(${order.id}, this.value)" class="status-select">
                    <option value="قيد الانتظار" ${order.status === "قيد الانتظار" ? "selected" : ""}>قيد الانتظار</option>
                    <option value="قيد المراجعة" ${order.status === "قيد المراجعة" ? "selected" : ""}>قيد المراجعة</option>
                    <option value="مكتمل" ${order.status === "مكتمل" ? "selected" : ""}>مكتمل</option>
                    <option value="ملغي" ${order.status === "ملغي" ? "selected" : ""}>ملغي</option>
                </select>
            </td>
            <td>${order.note || "-"}</td>
            <td>${order.date}</td>
            <td>
                <button onclick="deleteOrder(${order.id})" class="delete-btn">حذف</button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
    
    updateStats();
}

function updateStats() {
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    
    let total = orders.length;
    let pending = orders.filter(o => o.status === "قيد الانتظار").length;
    let completed = orders.filter(o => o.status === "مكتمل").length;
    let vodafone = orders.filter(o => o.paymentMethod === "vodafone").length;
    let orange = orders.filter(o => o.paymentMethod === "orange").length;
    
    // تحديث الإحصائيات
    document.getElementById("totalOrders").textContent = total;
    document.getElementById("pendingOrders").textContent = pending;
    document.getElementById("completedOrders").textContent = completed;
    document.getElementById("vodafoneOrders").textContent = vodafone;
    
    // إضافة إحصائيات إضافية إذا كانت موجودة
    let statsDiv = document.getElementById("stats");
    if(statsDiv.querySelector(".stats-grid")) {
        let statsGrid = statsDiv.querySelector(".stats-grid");
        // تحديث العناصر الموجودة
        let statBoxes = statsGrid.querySelectorAll(".stat-box");
        if(statBoxes.length >= 4) {
            statBoxes[0].querySelector(".stat-number").textContent = total;
            statBoxes[1].querySelector(".stat-number").textContent = pending;
            statBoxes[2].querySelector(".stat-number").textContent = completed;
            statBoxes[3].querySelector(".stat-number").textContent = vodafone;
            
            // إضافة صندوق للإحصائية الخامسة إذا لم يكن موجودًا
            if(statBoxes.length < 5) {
                let newStatBox = document.createElement("div");
                newStatBox.className = "stat-box";
                newStatBox.innerHTML = `
                    <span class="stat-number">${orange}</span>
                    <span class="stat-label">اورنچ كاش</span>
                `;
                statsGrid.appendChild(newStatBox);
            }
        }
    }
}

function updateStatus(orderId, newStatus) {
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    let orderIndex = orders.findIndex(o => o.id === orderId);
    
    if(orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        localStorage.setItem("orders", JSON.stringify(orders));
        loadOrders();
    }
}

function deleteOrder(orderId) {
    if(confirm("هل أنت متأكد من حذف هذا الطلب؟")) {
        let orders = JSON.parse(localStorage.getItem("orders")) || [];
        orders = orders.filter(o => o.id !== orderId);
        localStorage.setItem("orders", JSON.stringify(orders));
        loadOrders();
    }
}

// تصدير الطلبات (وظيفة إضافية)
function exportOrders() {
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    if(orders.length === 0) {
        alert("لا توجد طلبات لتصديرها");
        return;
    }
    
    let csv = "رقم,المستخدم,Robux,Coins,رقم الهاتف,طريقة الدفع,الحالة,ملاحظات,التاريخ\n";
    
    orders.forEach((order, index) => {
        let paymentText = order.paymentMethod;
        if(order.paymentMethod === "vodafone") paymentText = "فودافون كاش";
        else if(order.paymentMethod === "orange") paymentText = "اورنچ كاش";
        else if(order.paymentMethod === "bank") paymentText = "تحويل بنكي";
        
        csv += `${index + 1},${order.user},${order.robux},${order.coins},${order.contact},${paymentText},${order.status},"${order.note || ''}",${order.date}\n`;
    });
    
    let blob = new Blob(["\ufeff" + csv], { type: 'text/csv;charset=utf-8;' });
    let link = document.createElement("a");
    let url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `طلبات_روبكس_${new Date().toLocaleDateString('ar-EG')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// تهيئة الصفحة عند التحميل
document.addEventListener('DOMContentLoaded', function() {
    // إضافة event listener لحقل الملاحظات إذا كان موجودًا
    let noteField = document.getElementById("transaction-note");
    if(noteField) {
        noteField.placeholder = "مثال: وقت التحويل، رقم العملية، سكرين شوت للإيصال...";
    }
    
    // إضافة زر العودة للباقات إذا لم يكن موجودًا في HTML
    if(!document.querySelector('.back-btn')) {
        let orderForm = document.getElementById("orderForm");
        if(orderForm) {
            let backButton = document.createElement("button");
            backButton.className = "back-btn";
            backButton.innerHTML = '<i class="fas fa-arrow-right"></i> العودة للباقات';
            backButton.onclick = goBackToPacks;
            orderForm.querySelector('.form-actions').prepend(backButton);
        }
    }
});

// دالة del القديمة (للتوافق مع الكود السابق)
function del(index) {
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    orders.splice(index, 1);
    localStorage.setItem("orders", JSON.stringify(orders));
    loadOrders();
}