import type { LocalizedText } from "@handyweb/core";
import type { IssueCode, NwCheck } from "./logic";

export const strings = {
    check: { fa: "بررسی", en: "Check" },
    target: { fa: "مقصد", en: "Target" },
    targetHost: { fa: "نام دامنه یا نشانی IP", en: "Domain name or IP address" },
    targetAny: { fa: "دامنه، دامنه:درگاه، یا نشانی", en: "Domain, domain:port, or URL" },
    targetHostPort: { fa: "دامنه:درگاه", en: "Domain:port" },
    targetTls: { fa: "دامنه یا دامنه:درگاه", en: "Domain or domain:port" },
    targetUrl: { fa: "نشانی کامل (http یا https)", en: "Full URL (http or https)" },
    targetList: { fa: "مقصدها (هر خط یکی، اختیاری)", en: "Targets (one per line, optional)" },
    resolvers: {
        fa: "سرور DNS (هر خط یکی، اختیاری)",
        en: "DNS resolvers (one per line, optional)",
    },
    resolverHint: {
        fa: "نمونه: 1.1.1.1 یا tls://9.9.9.9 یا https://dns.google/dns-query",
        en: "Example: 1.1.1.1 or tls://9.9.9.9 or https://dns.google/dns-query",
    },
    profile: { fa: "حالت بررسی", en: "Profile" },
    quick: { fa: "سریع", en: "Quick" },
    standard: { fa: "معمولی", en: "Standard" },
    deep: { fa: "عمیق", en: "Deep" },
    region: { fa: "منطقه", en: "Region" },
    regionDefault: { fa: "پیش‌فرض", en: "Default" },
    control: {
        fa: "دامنه شاهد (اختیاری)",
        en: "Control domain (optional)",
    },
    traceMethod: { fa: "روش ردیابی", en: "Trace method" },
    auto: { fa: "خودکار", en: "Auto" },
    port: { fa: "درگاه (اختیاری)", en: "Port (optional)" },
    httpMethod: { fa: "روش HTTP", en: "HTTP method" },
    maxRedirects: { fa: "بیشینه تغییر مسیر (۱ تا ۵۰)", en: "Max redirects (1 to 50)" },
    reachPreset: { fa: "فهرست آماده", en: "Preset list" },
    presetNone: { fa: "بدون", en: "None" },
    presetDev: { fa: "توسعه‌دهنده", en: "Developer" },
    presetWork: { fa: "کار", en: "Work" },
    json: { fa: "خروجی JSON", en: "JSON output" },
    quiet: { fa: "فقط خطاها", en: "Errors only" },
    command: { fa: "فرمان", en: "Command" },
    commandHere: {
        fa: "پس از پر کردن فرم، فرمان اینجا می‌آید.",
        en: "The command appears here when the form is complete.",
    },
    needsRoot: {
        fa: "برای دیدن همه روترها، فرمان را با sudo اجرا کنید. بدون sudo، nw از TCP استفاده می‌کند و فقط تعداد گام‌ها را نشان می‌دهد. روی ویندوز کار نمی‌کند.",
        en: "Run this command with sudo to see every router. Without sudo, nw uses TCP and shows only the hop count. It does not work on Windows.",
    },
    issues: { fa: "این موارد را درست کنید", en: "Fix these first" },
    howToRead: { fa: "خروجی را چگونه بخوانیم", en: "How to read the result" },
    exitCodes: { fa: "کد خروج", en: "Exit codes" },
    installTitle: { fa: "نصب nw", en: "Install nw" },
    installGo: {
        fa: "اگر Go دارید، همین یک فرمان کافی است. فایل در ‎$(go env GOPATH)/bin‎ (معمولا ‎~/go/bin‎) قرار می‌گیرد.",
        en: "If you have Go, this one command is enough. It puts the file in $(go env GOPATH)/bin, usually ~/go/bin.",
    },
    installOther: {
        fa: "روش‌های دیگر نصب در صفحه نصب nwrk.ir هستند: نسخه آماده برای لینوکس، macOS و ویندوز، و اسکریپت نصب.",
        en: "Other ways to install are on the nwrk.ir install page: ready-made builds for Linux, macOS, and Windows, and install scripts.",
    },
    installWarning: {
        fa: "اسکریپت‌های نصب یک اسکریپت را دانلود و اجرا می‌کنند. پیش از اجرا، آن را بخوانید.",
        en: "The install scripts download a script and run it. Read the script before you run it.",
    },
    newTab: { fa: "(در زبانه جدید باز می‌شود)", en: "(opens in a new tab)" },
    installLink: { fa: "صفحه نصب nwrk.ir", en: "nwrk.ir install page" },
    note: {
        fa: "این صفحه فقط فرمان را می‌سازد. nw را خودتان روی دستگاه خود اجرا می‌کنید.",
        en: "This page only builds the command. You run nw yourself, on your own device.",
    },
} as const satisfies Record<string, LocalizedText>;

export const issueMessages: Record<IssueCode, LocalizedText> = {
    "target-missing": { fa: "مقصد را بنویسید.", en: "Enter a target." },
    "target-bad": {
        fa: "مقصد درست نیست. دامنه یا نشانی IP بنویسید، بدون فاصله و علامت‌های خاص.",
        en: "This target is not valid. Use a domain or an IP address, with no spaces or special characters.",
    },
    "target-port-missing": {
        fa: "برای این بررسی، درگاه لازم است. برای نمونه example.com:443",
        en: "This check needs a port. For example: example.com:443",
    },
    "target-url-needed": {
        fa: "نشانی کامل با http:// یا https:// بنویسید.",
        en: "Enter a full URL that starts with http:// or https://",
    },
    "resolver-bad": {
        fa: "این سرور DNS درست نیست. شکل درست: host، host:port، tcp://host، tls://host یا https://host/مسیر",
        en: "This DNS resolver is not valid. Use host, host:port, tcp://host, tls://host, or https://host/path",
    },
    "control-bad": {
        fa: "دامنه شاهد باید یک نام دامنه ساده باشد.",
        en: "The control domain must be a plain domain name.",
    },
    "port-bad": { fa: "درگاه باید عددی از ۱ تا ۶۵۵۳۵ باشد.", en: "The port must be 1 to 65535." },
    "redirects-bad": {
        fa: "بیشینه تغییر مسیر باید عددی از ۱ تا ۵۰ باشد.",
        en: "Max redirects must be a number from 1 to 50.",
    },
};

/** The name of each check, what it does, and how to read its result. */
export const checkInfo: Record<
    NwCheck,
    { name: LocalizedText; what: LocalizedText; read: LocalizedText[]; exit: LocalizedText }
> = {
    diagnose: {
        name: { fa: "عیب‌یابی اتصال (diagnose)", en: "Diagnose a connection (diagnose)" },
        what: {
            fa: "یک مقصد را مرحله به مرحله تست می‌کند: DNS، بعد TCP، بعد TLS، بعد HTTP. اولین مرحله خراب را نشان می‌دهد.",
            en: "Tests a destination one step at a time: DNS, then TCP, then TLS, then HTTP. It shows the first step that fails.",
        },
        read: [
            {
                fa: "در خلاصه، هر مرحله یکی از این‌هاست: ok، FAIL، partial، skipped یا not run.",
                en: "In the summary, each step is ok, FAIL, partial, skipped, or not run.",
            },
            {
                fa: "اولین مرحله‌ای را که ok نیست پیدا کنید. مرحله‌های بعد از آن skipped هستند و دلیلش کنارشان نوشته شده.",
                en: "Find the first step that is not ok. The steps after it are skipped, and the reason is next to each one.",
            },
            {
                fa: "بخش فرضیه‌ها علت‌های ممکن را می‌گوید. اطمینان آن کم، متوسط یا زیاد است. این بخش حکم قطعی نیست.",
                en: "The hypotheses section lists possible causes. Confidence is low, medium, or high. These are guesses, not final answers.",
            },
        ],
        exit: {
            fa: "۰: مشکلی نبود. ۱: خطا یا هشدار. ۲: فرمان اشتباه است. ۱۳۰: با Ctrl-C متوقف شد.",
            en: "0: no problem. 1: an error or a warning. 2: wrong command. 130: stopped with Ctrl-C.",
        },
    },
    doctor: {
        name: { fa: "بررسی دستگاه و منطقه (doctor)", en: "Check this device and region (doctor)" },
        what: {
            fa: "اول شبکه همین دستگاه را می‌خواند. بعد به چند سایت مرجع داخلی و خارجی یک درخواست HTTPS می‌فرستد. با --region ir سایت‌های مرجع ایران را می‌گیرد.",
            en: "First it reads the network setup of this device. Then it sends one HTTPS request to each domestic and international test site. With --region ir, it uses the Iran test sites.",
        },
        read: [
            {
                fa: "نتیجه local یعنی مشکل از همین دستگاه است.",
                en: "The result local means the problem is on this device.",
            },
            {
                fa: "نتیجه domestic یعنی سایت‌های داخلی باز نمی‌شوند.",
                en: "The result domestic means the domestic sites do not open.",
            },
            {
                fa: "نتیجه international یعنی سایت‌های خارجی باز نمی‌شوند ولی داخلی‌ها باز می‌شوند.",
                en: "The result international means the foreign sites do not open, but the domestic ones do.",
            },
            {
                fa: "نتیجه‌های دیگر: healthy، upstream و partial.",
                en: "The other results are healthy, upstream, and partial.",
            },
        ],
        exit: {
            fa: "۰: سالم. ۱: مشکل دارد. ۲: فرمان اشتباه است. ۱۳۰: با Ctrl-C متوقف شد.",
            en: "0: healthy. 1: a problem. 2: wrong command. 130: stopped with Ctrl-C.",
        },
    },
    dns: {
        name: { fa: "تست DNS (test dns)", en: "DNS lookup test (test dns)" },
        what: {
            fa: "نام دامنه را از یک یا چند سرور DNS می‌پرسد و جواب را نشان می‌دهد. سرور می‌تواند UDP یا TCP ساده، DoT (با tls://) یا DoH (با https://) باشد.",
            en: "Asks one or more DNS servers about a domain and shows the answer. A server can use plain UDP or TCP, DoT (with tls://), or DoH (with https://).",
        },
        read: [
            {
                fa: "وضعیت یکی از این‌هاست: success، failure، skipped یا inconclusive.",
                en: "The status is success, failure, skipped, or inconclusive.",
            },
            {
                fa: "کد خطا علت را می‌گوید. dns.nxdomain: دامنه وجود ندارد. dns.timeout: جوابی نیامد. dns.servfail و dns.refused: سرور جواب نداد. dns.no_answer: دامنه هست ولی این نوع رکورد را ندارد.",
                en: "The error code gives the cause. dns.nxdomain: the domain does not exist. dns.timeout: no answer came. dns.servfail and dns.refused: the server did not answer. dns.no_answer: the domain exists but has no record of this type.",
            },
            {
                fa: "چند سرور را کنار هم بگذارید و جواب‌هایشان را مقایسه کنید.",
                en: "Add several servers and compare their answers.",
            },
        ],
        exit: {
            fa: "۰: همه موفق بودند. ۱: دست‌کم یکی ناموفق بود. ۲: فرمان اشتباه است.",
            en: "0: all worked. 1: at least one failed. 2: wrong command.",
        },
    },
    tcp: {
        name: { fa: "تست TCP (test tcp)", en: "TCP connection test (test tcp)" },
        what: {
            fa: "سعی می‌کند به یک دامنه و درگاه وصل شود. داده‌ای نمی‌فرستد.",
            en: "Tries to connect to a host and port. It sends no data.",
        },
        read: [
            {
                fa: "tcp.refused: دستگاه جواب داد ولی درگاه بسته است. tcp.timeout: جوابی نیامد، شاید فایروال یا قطعی باشد. tcp.reset: اتصال وسط کار قطع شد. tcp.unreachable: راهی به مقصد نیست.",
                en: "tcp.refused: the host answered, but the port is closed. tcp.timeout: no answer, maybe a firewall or an outage. tcp.reset: the connection was cut. tcp.unreachable: there is no route to the host.",
            },
        ],
        exit: {
            fa: "۰: وصل شد. ۱: وصل نشد. ۲: فرمان اشتباه است.",
            en: "0: connected. 1: failed. 2: wrong command.",
        },
    },
    tls: {
        name: { fa: "تست TLS (test tls)", en: "TLS handshake test (test tls)" },
        what: {
            fa: "اتصال امن TLS را برقرار می‌کند و گواهی را چک می‌کند. درگاه پیش‌فرض ۴۴۳ است.",
            en: "Opens a secure TLS connection and checks the certificate. The default port is 443.",
        },
        read: [
            {
                fa: "tls.cert_expired: گواهی تمام شده. tls.cert_untrusted: هیچ مرجع معتبری آن را تایید نکرده. tls.hostname_mismatch: گواهی برای نام دیگری است.",
                en: "tls.cert_expired: the certificate has expired. tls.cert_untrusted: no trusted authority signed it. tls.hostname_mismatch: the certificate is for another name.",
            },
            {
                fa: "tls.handshake_failure و tls.reset: اتصال امن برقرار نشد یا قطع شد.",
                en: "tls.handshake_failure and tls.reset: the secure connection failed or was cut.",
            },
        ],
        exit: {
            fa: "۰: موفق. ۱: ناموفق. ۲: فرمان اشتباه است.",
            en: "0: worked. 1: failed. 2: wrong command.",
        },
    },
    http: {
        name: { fa: "تست HTTP (test http)", en: "HTTP request test (test http)" },
        what: {
            fa: "یک درخواست HTTP می‌فرستد و تغییر مسیرها را دنبال می‌کند. روش پیش‌فرض GET است.",
            en: "Sends one HTTP request and follows redirects. The default method is GET.",
        },
        read: [
            {
                fa: "جواب 404 یا 503 هم یک تست کامل است و کد خروج ۰ می‌دهد. کد وضعیت HTTP را خودتان بخوانید.",
                en: "A 404 or 503 answer is still a finished test, with exit code 0. Read the HTTP status yourself.",
            },
            {
                fa: "http.redirect_loop: تغییر مسیرها دور خودشان می‌چرخند. http.timeout: جوابی نیامد. http.reset: اتصال قطع شد.",
                en: "http.redirect_loop: the redirects go in a circle. http.timeout: no answer came. http.reset: the connection was cut.",
            },
        ],
        exit: {
            fa: "۰: تست انجام شد. ۱: تست شکست خورد. ۲: فرمان اشتباه است.",
            en: "0: the test finished. 1: the test failed. 2: wrong command.",
        },
    },
    trace: {
        name: { fa: "ردیابی مسیر (path trace)", en: "Trace the path (path trace)" },
        what: {
            fa: "برای یک مقصد ping، traceroute و نکته‌های MTU را انجام می‌دهد.",
            en: "Runs ping, traceroute, and MTU hints for a destination.",
        },
        read: [
            {
                fa: "اگر یک روتر جواب ICMP نداد، یعنی آن روتر خراب نیست. خیلی از روترها جواب نمی‌دهند.",
                en: "If a router gives no ICMP answer, it does not mean the router is broken. Many routers do not answer.",
            },
            {
                fa: "برای دیدن روترها، فرمان را با sudo اجرا کنید. بدون sudo، روش TCP فقط تعداد گام‌ها را می‌دهد.",
                en: "To see the routers, run the command with sudo. Without sudo, the TCP method gives only the hop count.",
            },
        ],
        exit: {
            fa: "۰: مقصد جواب داد. ۱: مقصد جواب نداد. ۲: فرمان اشتباه است یا روش مجاز نیست.",
            en: "0: the destination answered. 1: it did not. 2: wrong command, or the method is not allowed.",
        },
    },
    interference: {
        name: {
            fa: "نشانه‌های دست‌کاری (security interference)",
            en: "Signs of interference (security interference)",
        },
        what: {
            fa: "جواب چند سرور DNS را با هم مقایسه می‌کند، TLS را با نام‌های مختلف تست می‌کند و HTTP را با HTTPS می‌سنجد. هدف پیدا کردن نشانه‌های دست‌کاری است.",
            en: "Compares the answers of several DNS servers, tests TLS with different server names, and compares HTTP with HTTPS. It looks for signs of tampering.",
        },
        read: [
            {
                fa: "هر یافته یک کد دارد، مثل DNS_ANSWER_MISMATCH یا TLS_SNI_DEPENDENT_FAILURE، و یک درجه اطمینان.",
                en: "Each finding has a code, such as DNS_ANSWER_MISMATCH or TLS_SNI_DEPENDENT_FAILURE, and a confidence level.",
            },
            {
                fa: "با یک بار تست، اطمینان هیچ‌وقت «زیاد» نمی‌شود. یافته یک نشانه است، نه اثبات.",
                en: "After one test, confidence is never high. A finding is a sign, not proof.",
            },
            {
                fa: "اگر یافته‌ای نبود، لزوما همه‌چیز سالم نیست.",
                en: "No finding does not always mean that all is fine.",
            },
        ],
        exit: {
            fa: "مثل diagnose: ۰ بدون خطا و هشدار، ۱ با خطا یا هشدار، ۲ فرمان اشتباه.",
            en: "Same as diagnose: 0 with no error or warning, 1 with one, 2 wrong command.",
        },
    },
    network: {
        name: {
            fa: "نمایش شبکه این دستگاه (network show)",
            en: "Show this device's network (network show)",
        },
        what: {
            fa: "کارت‌های شبکه، مسیرها، سرورهای DNS و پروکسی همین دستگاه را نشان می‌دهد. فقط می‌خواند.",
            en: "Shows the network interfaces, routes, DNS servers, and proxies of this device. It only reads.",
        },
        read: [
            {
                fa: "خروجی نشانی‌های دستگاه شما را دارد. پیش از گذاشتن آن در یک گزارش یا پیام، نشانی‌ها را پاک کنید.",
                en: "The output has the addresses of your device. Remove them before you paste the output in a report or a message.",
            },
            {
                fa: "زیرفرمان‌ها: interfaces، routes (روی ویندوز نیست)، dns-config و proxy.",
                en: "Subcommands: interfaces, routes (not on Windows), dns-config, and proxy.",
            },
        ],
        exit: {
            fa: "۰: انجام شد. ۲: فرمان اشتباه است.",
            en: "0: done. 2: wrong command.",
        },
    },
    reach: {
        name: { fa: "دسترسی به چند مقصد (reach)", en: "Reach a set of endpoints (reach)" },
        what: {
            fa: "چند مقصد را درخواست می‌کند و می‌گوید خرابی از سرور است یا از دست‌کاری شبکه.",
            en: "Requests a set of endpoints and says if a failure comes from the server or from network interference.",
        },
        read: [
            {
                fa: "REACH_SERVER_SIDE_RESTRICTION: سرور جواب 403 یا 451 داد. محدودیت از سمت سرور است.",
                en: "REACH_SERVER_SIDE_RESTRICTION: the server answered 403 or 451. The limit is on the server side.",
            },
            {
                fa: "REACH_NETWORK_INTERFERENCE: اتصال قطع شد، زمان تمام شد، اتصال امن برقرار نشد یا نشانی خصوصی آمد. اطمینان هیچ‌وقت «زیاد» نیست.",
                en: "REACH_NETWORK_INTERFERENCE: the connection was cut, timed out, failed the secure handshake, or got a private address. Confidence is never high.",
            },
        ],
        exit: {
            fa: "مثل diagnose.",
            en: "Same as diagnose.",
        },
    },
};
