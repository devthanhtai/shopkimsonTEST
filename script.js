// ==========================================
// 1. QUẢN LÝ TÀI KHOẢN (BẢO MẬT NÂNG CAO)
// ==========================================

// Chức năng Đăng ký (Đã thêm Gmail để bảo mật)
function handleRegister(user, email, pass) {
    if (!user || !email || !pass) {
        alert("Vui lòng điền đủ thông tin: Tài khoản, Gmail và Mật khẩu!");
        return;
    }
    
    // Kiểm tra định dạng Email
    if (!email.includes("@")) {
        alert("Địa chỉ Gmail không hợp lệ!");
        return;
    }

    let users = JSON.parse(localStorage.getItem('shop_users')) || [];
    if (users.find(u => u.username === user)) {
        alert("Tên tài khoản này đã tồn tại!");
        return;
    }

    // Thêm user mới với Gmail và số dư mặc định 0đ
    users.push({ 
        username: user, 
        email: email, 
        password: pass, 
        balance: 0 
    });

    localStorage.setItem('shop_users', JSON.stringify(users));
    alert("Đăng ký thành công! Chào mừng bạn đến với KIM SƠN.");
    window.location.href = "dangnhap.html"; 
}

// Chức năng Đăng nhập
function handleLogin(user, pass) {
    let users = JSON.parse(localStorage.getItem('shop_users')) || [];
    let found = users.find(u => u.username === user && u.password === pass);
    
    if (found) {
        localStorage.setItem('isLogin', user); 
        alert("Đăng nhập thành công!");
        window.location.href = "home.html"; 
    } else {
        alert("Sai tài khoản hoặc mật khẩu! Vui lòng kiểm tra lại.");
    }
}

// Chức năng Đăng xuất
function logout() {
    localStorage.removeItem('isLogin');
    window.location.href = "index.html"; 
}

// ==========================================
// 2. QUẢN LÝ NẠP THẺ & LỊCH SỬ
// ==========================================

function submitCard() {
    const type = document.getElementById('card_type').value;
    const amount = document.getElementById('card_amount').value;
    const code = document.getElementById('card_code').value;
    const seri = document.getElementById('card_seri').value;
    const user = localStorage.getItem('isLogin');

    if (!user) {
        alert("Vui lòng đăng nhập để nạp thẻ!");
        return;
    }

    if (!code || !seri) {
        alert("Vui lòng nhập đủ Mã thẻ và Seri!");
        return;
    }

    // Tạo bản ghi lịch sử nạp
    let history = JSON.parse(localStorage.getItem('nap_history')) || [];
    history.push({
        username: user,
        date: new Date().toLocaleString(),
        type: type,
        amount: amount,
        code: code,
        seri: seri,
        status: "Đang chờ duyệt"
    });
    localStorage.setItem('nap_history', JSON.stringify(history));

    alert("Gửi thẻ thành công! Hệ thống KIM SƠN sẽ duyệt trong ít phút.");
    window.location.href = "lichsu.html";
}

// ==========================================
// 3. QUẢN LÝ SHOP (DÀNH CHO NHÂN VIÊN)
// ==========================================

function staffPostAcc() {
    const title = document.getElementById('acc_title').value;
    const price = document.getElementById('acc_price').value;
    const thumb = document.getElementById('acc_thumb').value; 
    const album = document.getElementById('acc_album').value; 
    const rank = document.getElementById('acc_rank').value;

    if (!title || !price || !thumb) {
        alert("Vui lòng nhập tiêu đề, giá và link ảnh đại diện!");
        return;
    }

    // Biến chuỗi album thành mảng ảnh (cách nhau bởi dấu phẩy)
    const albumArray = album.split(',').map(img => img.trim()).filter(img => img !== "");

    let products = JSON.parse(localStorage.getItem('shop_products')) || [];
    
    products.push({
        id: "MS" + Math.floor(Math.random() * 100000), // Mã số tự động
        title: title,
        price: parseInt(price),
        thumb: thumb,
        album: albumArray,
        rank: rank,
        status: "Available",
        date: new Date().toLocaleDateString()
    });

    localStorage.setItem('shop_products', JSON.stringify(products));
    alert("Đã đăng Acc kèm album ảnh lên shop thành công!");
    window.location.href = "shop.html"; 
}

// ==========================================
// 4. CHỨC NĂNG CẬP NHẬT THÔNG TIN (PROFILE)
// ==========================================

function updateProfile() {
    const user = localStorage.getItem('isLogin');
    const newEmail = document.getElementById('prof_email').value.trim();
    const newPass = document.getElementById('prof_pass').value.trim();

    let users = JSON.parse(localStorage.getItem('shop_users')) || [];
    let idx = users.findIndex(u => u.username === user);

    if (idx !== -1) {
        users[idx].email = newEmail;
        
        if (newPass !== "") {
            if (newPass.length < 6) {
                alert("Mật khẩu mới phải có ít nhất 6 ký tự!");
                return;
            }
            users[idx].password = newPass;
            localStorage.setItem('shop_users', JSON.stringify(users));
            alert("Đổi mật khẩu thành công! Vui lòng đăng nhập lại.");
            logout(); // Buộc đăng nhập lại bằng pass mới
        } else {
            localStorage.setItem('shop_users', JSON.stringify(users));
            alert("Cập nhật thông tin Gmail thành công!");
            location.reload();
        }
    }
}
// --- HÀM DÀNH CHO ADMIN DUYỆT THẺ/BANK ---
function adminApprove(username, amount, historyIndex) {
    let users = JSON.parse(localStorage.getItem('shop_users')) || [];
    let history = JSON.parse(localStorage.getItem('nap_history')) || [];
    
    // 1. Tìm người dùng để cộng tiền
    let userIdx = users.findIndex(u => u.username === username);
    if (userIdx !== -1) {
        users[userIdx].balance = (users[userIdx].balance || 0) + parseInt(amount);
        
        // 2. Cập nhật trạng thái trong lịch sử
        history[historyIndex].status = "Thành công";
        
        // 3. Lưu lại tất cả
        localStorage.setItem('shop_users', JSON.stringify(users));
        localStorage.setItem('nap_history', JSON.stringify(history));
        
        alert("Đã duyệt thành công! " + username + " được cộng " + amount + "đ");
        location.reload();
    } else {
        alert("Không tìm thấy người dùng này!");
    }
}

function adminReject(historyIndex) {
    let history = JSON.parse(localStorage.getItem('nap_history')) || [];
    history[historyIndex].status = "Thẻ sai/Lỗi";
    localStorage.setItem('nap_history', JSON.stringify(history));
    alert(" Đã từ chối yêu cầu này!");
    location.reload();
}
// Cập nhật hàm nạp thẻ để chống trùng mã trong nội bộ shop
function submitCard() {
    const code = document.getElementById('card_code').value.trim();
    const seri = document.getElementById('card_seri').value.trim();
    const user = localStorage.getItem('isLogin');

    // 1. Kiểm tra xem mã này đã từng có ai nạp trên shop mình chưa
    let history = JSON.parse(localStorage.getItem('nap_history')) || [];
    let isUsed = history.find(h => h.code === code);

    if (isUsed) {
        alert("Lỗi: Mã thẻ này đang được xử lý hoặc đã tồn tại trong hệ thống!");
        return;
    }

    if(!code || !seri) {
        alert("Vui lòng nhập đủ Mã thẻ và Seri!");
        return;
    }

    // 2. Nếu chưa có, tiến hành lưu vào lịch sử chờ duyệt
    history.push({
        username: user,
        date: new Date().toLocaleString(),
        type: document.getElementById('card_type').value,
        amount: document.getElementById('card_amount').value,
        code: code,  // Lưu mã thẻ để Admin check
        seri: seri,  // Lưu seri để Admin check
        status: "Đang chờ duyệt"
    });
    
    localStorage.setItem('nap_history', JSON.stringify(history));
    alert("Gửi thẻ thành công! Admin sẽ kiểm tra mã thẻ này.");
    window.location.href = "lichsu.html";
}