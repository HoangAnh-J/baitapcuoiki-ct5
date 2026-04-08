const API = "http://localhost:5000";
let token = localStorage.getItem("token") || "";

// ================= KIỂM TRA TRẠNG THÁI ĐĂNG NHẬP =================
function checkLoginUI() {
    const token = localStorage.getItem("token");
    const btnLogin = document.getElementById("btnLogin");
    const btnRegister = document.getElementById("btnRegister");
    const btnLogout = document.getElementById("btnLogout");
    const userInfo = document.getElementById("userInfo");

    if (token) {
        if(btnLogin) btnLogin.style.display = "none";
        if(btnRegister) btnRegister.style.display = "none";
        if(btnLogout) btnLogout.style.display = "inline-block";
        userInfo.innerText = "Đã đăng nhập ✅";
    } else {
        if(btnLogin) btnLogin.style.display = "inline-block";
        if(btnRegister) btnRegister.style.display = "inline-block";
        if(btnLogout) btnLogout.style.display = "none";
        userInfo.innerText = "";
    }
}

// ================= ĐĂNG KÝ & ĐĂNG NHẬP =================
async function register() {
    const username = document.getElementById("r_username").value;
    const email = document.getElementById("r_email").value;
    const password = document.getElementById("r_password").value;

    try {
        const res = await fetch(`${API}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, email, password })
        });
        if (res.ok) {
            alert("Đăng ký thành công!");
            document.getElementById("registerBox").style.display = "none";
        } else {
            alert("Đăng ký thất bại.");
        }
    } catch (err) { console.error(err); }
}

async function login() {
    const email = document.getElementById("l_email").value;
    const password = document.getElementById("l_password").value;

    try {
        const res = await fetch(`${API}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (data.token) {
            token = data.token;
            localStorage.setItem("token", token);
            alert("Đăng nhập thành công!");
            checkLoginUI();
            document.getElementById("loginBox").style.display = "none";
            getPosts();
        } else {
            alert("Sai tài khoản hoặc mật khẩu.");
        }
    } catch (err) { alert("Lỗi kết nối Server."); }
}

function logout() {
    token = "";
    localStorage.removeItem("token");
    location.reload();
}

// ================= TẢI BÀI VIẾT (TỐI ƯU GIAO DIỆN NÚT & BÌNH LUẬN) =================
async function getPosts() {
    try {
        const res = await fetch(`${API}/posts`);
        const data = await res.json();
        const postsContainer = document.getElementById("posts");
        postsContainer.innerHTML = ""; 

        data.forEach(p => {
            postsContainer.innerHTML += `
                <div class="card">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div style="display: flex; align-items: center; margin-bottom: 10px;">
                            <div style="width: 35px; height: 35px; background: #4a90e2; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; margin-right: 10px;">
                                ${p.User?.email ? p.User.email[0].toUpperCase() : 'U'}
                            </div>
                            <b style="color: #1877f2;">${p.User?.email || "User"}</b>
                        </div>
                        <small style="color: #888;">#${p.id}</small>
                    </div>
                    
                    <p style="font-size: 1.05em; margin: 10px 0;">${p.content}</p>

                    ${p.image ? `<img src="${API}${p.image}" style="width:100%; border-radius:12px; margin-bottom: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">` : ""}

                    <div style="display: flex; gap: 10px; border-top: 1px solid #eee; padding-top: 15px; margin-top: 10px;">
                        <button onclick="likePost(${p.id})" style="background: #1877f2; color: white; flex: 1; border-radius: 8px; font-weight: bold; height: 40px;">
                            👍 Thích
                        </button>
                    </div>

                    <div style="display: flex; gap: 8px; margin-top: 15px; align-items: center;">
                        <input id="input-${p.id}" placeholder="Viết bình luận..." 
                               style="flex-grow: 1; padding: 10px; border-radius: 20px; border: 1px solid #ddd; margin-bottom: 0; height: 40px; box-sizing: border-box;">
                        <button onclick="comment(${p.id})" 
                                style="background: #0084ff; color: white; padding: 0 20px; border-radius: 20px; height: 40px; font-weight: bold; white-space: nowrap;">
                            Gửi
                        </button>
                    </div>
                </div>
            `;
        });
    } catch (err) { console.error("Lỗi tải bài viết:", err); }
}

// ================= TẢI ẢNH LÊN =================
// ================= TẢI ẢNH LÊN (BẢN FIX TRIỆT ĐỂ) =================
async function upload() {
    const fileInput = document.getElementById("file");
    const uploadBtn = document.querySelector("button[onclick='upload()']"); // Tìm nút upload

    if (!fileInput.files[0]) {
        alert("Bạn chưa chọn file ảnh nào.");
        return;
    }

    // Hiệu ứng đang tải để người dùng không bấm liên tục
    const originalText = uploadBtn.innerText;
    uploadBtn.innerText = "Đang tải...";
    uploadBtn.disabled = true;

    const formData = new FormData();
    formData.append("file", fileInput.files[0]);

    try {
        const res = await fetch(`${API}/upload`, {
            method: "POST",
            // LƯU Ý: Không thêm Headers Content-Type ở đây, trình duyệt sẽ tự xử lý cho FormData
            body: formData
        });

        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.message || "Server error");
        }

        const data = await res.json();
        
        if (data.url) {
            window.imageUrl = data.url; 
            alert("Tải ảnh thành công! Bạn có thể Đăng bài ngay.");
            console.log("Link ảnh:", window.imageUrl);
        }
    } catch (err) {
        console.error("Lỗi Upload:", err);
        alert("Không thể kết nối đến Server để upload. Hãy kiểm tra Backend hoặc đường dẫn API.");
    } finally {
        // Trả lại trạng thái nút
        uploadBtn.innerText = originalText;
        uploadBtn.disabled = false;
    }
}

// ================= ĐĂNG BÀI MỚI =================
async function createPost() {
    const content = document.getElementById("post_content").value;
    const categoryId = document.getElementById("category").value;

    if (!token) return alert("Vui lòng đăng nhập!");
    if (!content && !window.imageUrl) return alert("Hãy nhập gì đó hoặc chọn ảnh!");

    try {
        await fetch(`${API}/posts`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                content,
                categoryId,
                image: window.imageUrl || ""
            })
        });

        alert("Đăng bài thành công!");
        document.getElementById("post_content").value = "";
        document.getElementById("file").value = "";
        window.imageUrl = ""; 
        getPosts(); 
    } catch (err) { alert("Lỗi khi đăng bài."); }
}

// ================= LIKE & COMMENT =================
async function likePost(postId) {
    if (!token) return alert("Hãy đăng nhập để Like!");
    await fetch(`${API}/likes`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ postId })
    });
    alert("🔔 Bạn đã thích bài viết!");
}

async function comment(postId) {
    const content = document.getElementById(`input-${postId}`).value;
    if (!token) return alert("Vui lòng đăng nhập!");
    if (!content) return;

    await fetch(`${API}/comments`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ postId, content })
    });
    document.getElementById(`input-${postId}`).value = "";
    alert("🔔 Đã gửi bình luận!");
}
async function follow(userId) {
  await fetch(`${API}/follows`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token
    },
    body: JSON.stringify({ followingId: userId })
  });

  alert("Follow thành công");
}

// ================= MESSAGE =================
async function sendMessage() {
  const content = document.getElementById("message").value;

  await fetch(`${API}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token
    },
    body: JSON.stringify({
      content,
      ConversationId: 1 // ⚠️ tạm fix
    })
  });

  alert("Đã gửi");
}

async function getMessages() {
  const res = await fetch(`${API}/messages`, {
    headers: { "Authorization": "Bearer " + token }
  });

  const data = await res.json();

  document.getElementById("messages").innerHTML =
    data.map(m => `<p>${m.content}</p>`).join("");
}

// Chức năng chuyển đổi giữa các trang/phần nội dung


// Gắn sự kiện này vào HTML của bạn như sau:
// <li onclick="navigateTo('home')">🏠 Trang chủ</li>
// <li onclick="navigateTo('profile')">👤 Cá nhân</li>
// ================= CONVERSATION =================
async function createConversation() {
  const name = document.getElementById("conversation_name").value;
  const user1 = document.getElementById("user1").value;
  const user2 = document.getElementById("user2").value;

  await fetch(`${API}/conversations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token
    },
    body: JSON.stringify({ name, user1, user2 })
  });

  alert("Tạo phòng chat thành công");
}

// ================= NOTIFICATION =================

// ... các hàm khác (sendMessage, getMessages...) giữ nguyên ...

// ================= KHỞI TẠO =================
checkLoginUI();
getPosts();