using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace IeltsDaily60Installer
{
    public class InstallerForm : Form
    {
        private Label lblStatus;
        private TextBox txtLog;
        private Button btnWifi;
        private Button btnUsb;
        private Button btnFolder;
        private Button btnDownloadCloud;
        private TcpListener httpServer;
        private bool serverRunning = false;

        private const string ReleaseApkUrl = "https://github.com/shadow191208/ielts-study/releases/download/v1.0.0/ielts.apk";
        private const string ReleasesPageUrl = "https://github.com/shadow191208/ielts-study/releases";

        private string ApkPath
        {
            get { return Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "ielts.apk"); }
        }

        public InstallerForm()
        {
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            this.Text = "IELTS Daily 60 — Trình Cài Đặt Cho Điện Thoại Android";
            this.Size = new Size(650, 520);
            this.StartPosition = FormStartPosition.CenterScreen;
            this.FormBorderStyle = FormBorderStyle.FixedSingle;
            this.MaximizeBox = false;
            this.BackColor = Color.FromArgb(250, 250, 249);
            this.Font = new Font("Segoe UI", 9.5f, FontStyle.Regular);

            Panel header = new Panel
            {
                Dock = DockStyle.Top,
                Height = 82,
                BackColor = Color.FromArgb(249, 115, 22)
            };

            Label title = new Label
            {
                Text = "📱 IELTS Daily 60 — Cài App Sang Điện Thoại Android",
                ForeColor = Color.White,
                Font = new Font("Segoe UI", 14f, FontStyle.Bold),
                AutoSize = true,
                Location = new Point(20, 14)
            };

            Label sub = new Label
            {
                Text = "Hồ sơ: Nguyễn Bảo Nam (2.0 → 6.0) · 4 Tab gọn nhẹ: Điểm danh · Thu âm · Ôn thẻ · Ghi chú",
                ForeColor = Color.FromArgb(255, 247, 237),
                Font = new Font("Segoe UI", 9.2f, FontStyle.Regular),
                AutoSize = true,
                Location = new Point(22, 46)
            };
            header.Controls.Add(title);
            header.Controls.Add(sub);

            Label noteBox = new Label
            {
                Text = "💡 Lưu ý: Hệ điều hành Android cài ứng dụng bằng gói ielts.apk (không chạy trực tiếp file .exe trên điện thoại).\r\n" +
                       "Công cụ ielts.exe này trên Windows giúp bạn chuyển & cài ielts.apk sang máy Android chỉ với 1 cú nhấp:",
                Location = new Point(20, 96),
                Size = new Size(595, 44),
                ForeColor = Color.FromArgb(68, 64, 60)
            };

            lblStatus = new Label
            {
                Location = new Point(20, 146),
                Size = new Size(595, 26),
                Font = new Font("Segoe UI", 9.5f, FontStyle.Bold),
                ForeColor = Color.FromArgb(22, 101, 52)
            };

            btnWifi = CreateActionButton(
                "📡 Cách 1 (Khuyên dùng): Phát link Wi-Fi & Mã QR để điện thoại tải ielts.apk không cần dây",
                new Point(20, 180),
                Color.FromArgb(28, 25, 23),
                Color.White
            );
            btnWifi.Click += OnStartWifiServer;

            btnUsb = CreateActionButton(
                "🔌 Cách 2: Cài trực tiếp qua cáp USB (ADB Install 1-Click khi đã cắm điện thoại)",
                new Point(20, 232),
                Color.FromArgb(37, 99, 235),
                Color.White
            );
            btnUsb.Click += OnInstallViaUsbAdb;

            btnFolder = new Button
            {
                Text = "📂 Mở file ielts.apk (Gửi Zalo/Drive)",
                Location = new Point(20, 284),
                Size = new Size(290, 42),
                BackColor = Color.White,
                ForeColor = Color.FromArgb(28, 25, 23),
                FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI", 9.5f, FontStyle.Bold),
                Cursor = Cursors.Hand
            };
            btnFolder.Click += OnOpenExplorer;

            btnDownloadCloud = new Button
            {
                Text = "☁️ Tải / Cập nhật ielts.apk từ GitHub",
                Location = new Point(325, 284),
                Size = new Size(290, 42),
                BackColor = Color.White,
                ForeColor = Color.FromArgb(194, 65, 12),
                FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI", 9.5f, FontStyle.Bold),
                Cursor = Cursors.Hand
            };
            btnDownloadCloud.Click += OnDownloadFromGitHub;

            txtLog = new TextBox
            {
                Location = new Point(20, 338),
                Size = new Size(595, 125),
                Multiline = true,
                ReadOnly = true,
                ScrollBars = ScrollBars.Vertical,
                BackColor = Color.FromArgb(28, 25, 23),
                ForeColor = Color.FromArgb(231, 229, 228),
                Font = new Font("Consolas", 9.2f)
            };

            this.Controls.Add(header);
            this.Controls.Add(noteBox);
            this.Controls.Add(lblStatus);
            this.Controls.Add(btnWifi);
            this.Controls.Add(btnUsb);
            this.Controls.Add(btnFolder);
            this.Controls.Add(btnDownloadCloud);
            this.Controls.Add(txtLog);

            this.FormClosing += (s, e) => StopServer();
            RefreshApkStatus();
        }

        private Button CreateActionButton(string text, Point loc, Color bg, Color fg)
        {
            Button b = new Button
            {
                Text = text,
                Location = loc,
                Size = new Size(595, 44),
                BackColor = bg,
                ForeColor = fg,
                FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI", 9.5f, FontStyle.Bold),
                Cursor = Cursors.Hand
            };
            b.FlatAppearance.BorderSize = 0;
            return b;
        }

        private void AppendLog(string msg)
        {
            if (this.InvokeRequired)
            {
                this.BeginInvoke(new Action<string>(AppendLog), msg);
                return;
            }
            txtLog.AppendText("[" + DateTime.Now.ToString("HH:mm:ss") + "] " + msg + "\r\n");
        }

        private void RefreshApkStatus()
        {
            if (File.Exists(ApkPath))
            {
                FileInfo fi = new FileInfo(ApkPath);
                double mb = fi.Length / (1024.0 * 1024.0);
                lblStatus.Text = string.Format("✅ Đã sẵn sàng gói cài đặt Android: ielts.apk ({0:0.00} MB)", mb);
                lblStatus.ForeColor = Color.FromArgb(22, 101, 52);
                AppendLog("Tìm thấy file ielts.apk tại: " + ApkPath);
            }
            else
            {
                lblStatus.Text = "⚠️ Chưa có ielts.apk trong thư mục — bấm '☁️ Tải ielts.apk từ GitHub' bên dưới!";
                lblStatus.ForeColor = Color.FromArgb(180, 83, 9);
                AppendLog("Chưa thấy ielts.apk cục bộ. Bạn có thể bấm nút Tải từ GitHub Release.");
            }
        }

        private void OnDownloadFromGitHub(object sender, EventArgs e)
        {
            btnDownloadCloud.Enabled = false;
            AppendLog("Đang tải ielts.apk mới nhất từ GitHub Release...");
            ThreadPool.QueueUserWorkItem(_ =>
            {
                try
                {
                    using (WebClient wc = new WebClient())
                    {
                        wc.Headers.Add("User-Agent", "IeltsDaily60Installer");
                        wc.DownloadFile(ReleaseApkUrl, ApkPath);
                    }
                    this.BeginInvoke(new Action(() =>
                    {
                        btnDownloadCloud.Enabled = true;
                        RefreshApkStatus();
                        AppendLog("🎉 Tải thành công ielts.apk!");
                    }));
                }
                catch (Exception ex)
                {
                    this.BeginInvoke(new Action(() =>
                    {
                        btnDownloadCloud.Enabled = true;
                        AppendLog("Không tải tự động được (" + ex.Message + "). Đang mở trang GitHub Releases trên trình duyệt...");
                        Process.Start(ReleasesPageUrl);
                    }));
                }
            });
        }

        private void OnOpenExplorer(object sender, EventArgs e)
        {
            if (File.Exists(ApkPath))
            {
                Process.Start("explorer.exe", "/select,\"" + ApkPath + "\"");
                AppendLog("Đã mở thư mục và chọn sẵn file ielts.apk. Bạn có thể kéo thả qua Zalo / Google Drive / Cáp USB!");
            }
            else
            {
                Process.Start("explorer.exe", "\"" + AppDomain.CurrentDomain.BaseDirectory + "\"");
            }
        }

        private void OnInstallViaUsbAdb(object sender, EventArgs e)
        {
            if (!File.Exists(ApkPath))
            {
                AppendLog("Chưa có file ielts.apk! Hãy bấm nút Tải từ GitHub trước.");
                return;
            }
            string adb = FindAdbPath();
            if (adb == null)
            {
                AppendLog("Máy chưa cài đặt ADB. Hãy dùng Cách 1 (Phát Wi-Fi) hoặc gửi file ielts.apk qua Zalo/Drive rất nhanh!");
                return;
            }
            AppendLog("Đang chạy: adb install -r ielts.apk ...");
            ThreadPool.QueueUserWorkItem(_ =>
            {
                try
                {
                    ProcessStartInfo psi = new ProcessStartInfo(adb, "install -r \"" + ApkPath + "\"")
                    {
                        RedirectStandardOutput = true,
                        RedirectStandardError = true,
                        UseShellExecute = false,
                        CreateNoWindow = true
                    };
                    using (Process p = Process.Start(psi))
                    {
                        string output = p.StandardOutput.ReadToEnd() + p.StandardError.ReadToEnd();
                        p.WaitForExit();
                        AppendLog(output.Trim());
                    }
                }
                catch (Exception ex)
                {
                    AppendLog("Lỗi ADB: " + ex.Message);
                }
            });
        }

        private string FindAdbPath()
        {
            string localSdk = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Android", "Sdk", "platform-tools", "adb.exe"
            );
            if (File.Exists(localSdk)) return localSdk;
            string[] paths = (Environment.GetEnvironmentVariable("PATH") ?? "").Split(';');
            foreach (string p in paths)
            {
                if (string.IsNullOrWhiteSpace(p)) continue;
                try
                {
                    string candidate = Path.Combine(p.Trim(), "adb.exe");
                    if (File.Exists(candidate)) return candidate;
                }
                catch { }
            }
            return null;
        }

        private string GetLocalWifiIp()
        {
            try
            {
                using (Socket s = new Socket(AddressFamily.InterNetwork, SocketType.Dgram, 0))
                {
                    s.Connect("8.8.8.8", 65530);
                    IPEndPoint ep = s.LocalEndPoint as IPEndPoint;
                    if (ep != null) return ep.Address.ToString();
                }
            }
            catch { }
            return "127.0.0.1";
        }

        private void OnStartWifiServer(object sender, EventArgs e)
        {
            if (!File.Exists(ApkPath))
            {
                AppendLog("Chưa thấy ielts.apk cục bộ — đang mở link tải trực tiếp từ GitHub Release...");
                Process.Start(ReleasesPageUrl);
                return;
            }
            if (serverRunning)
            {
                AppendLog("Trạm phát Wi-Fi đang chạy sẵn rồi! Mở link hiển thị phía trên bằng trình duyệt điện thoại.");
                return;
            }

            try
            {
                int port = 8765;
                httpServer = new TcpListener(IPAddress.Any, port);
                httpServer.Start();
                serverRunning = true;

                string ip = GetLocalWifiIp();
                string url = string.Format("http://{0}:{1}/ielts.apk", ip, port);
                AppendLog("📡 ĐÃ BẬT TRẠM TẢI WI-FI! Điện thoại bắt cùng Wi-Fi chỉ cần mở Chrome gõ:");
                AppendLog("👉 " + url);
                Clipboard.SetText(url);
                AppendLog("(Đã copy sẵn đường link vào Clipboard!)");

                Thread t = new Thread(ServeLoop) { IsBackground = true };
                t.Start();
            }
            catch (Exception ex)
            {
                AppendLog("Không mở được cổng 8765: " + ex.Message);
            }
        }

        private void ServeLoop()
        {
            while (serverRunning)
            {
                try
                {
                    TcpClient client = httpServer.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(_ => HandleClient(client));
                }
                catch { break; }
            }
        }

        private void HandleClient(TcpClient client)
        {
            using (client)
            using (NetworkStream ns = client.GetStream())
            {
                try
                {
                    byte[] reqBuf = new byte[1024];
                    ns.Read(reqBuf, 0, reqBuf.Length);
                    byte[] apkBytes = File.ReadAllBytes(ApkPath);
                    string header =
                        "HTTP/1.1 200 OK\r\n" +
                        "Content-Type: application/vnd.android.package-archive\r\n" +
                        "Content-Disposition: attachment; filename=\"ielts.apk\"\r\n" +
                        "Content-Length: " + apkBytes.Length + "\r\n" +
                        "Connection: close\r\n\r\n";
                    byte[] hBytes = Encoding.ASCII.GetBytes(header);
                    ns.Write(hBytes, 0, hBytes.Length);
                    ns.Write(apkBytes, 0, apkBytes.Length);
                    ns.Flush();
                    AppendLog("📲 Một điện thoại Android vừa tải xong ielts.apk qua Wi-Fi!");
                }
                catch { }
            }
        }

        private void StopServer()
        {
            serverRunning = false;
            try { if (httpServer != null) httpServer.Stop(); } catch { }
        }

        [STAThread]
        public static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new InstallerForm());
        }
    }
}
