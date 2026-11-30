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
    deep: { fa: "ژرف", en: "Deep" },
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
        fa: "برای دیدن همه روترها، این فرمان را با sudo اجرا کنید. بدون دسترسی ریشه، nw از روش TCP استفاده می‌کند و فقط تعداد گام‌ها را نشان می‌دهد. روی ویندوز پشتیبانی نمی‌شود.",
        en: "To see every router, run this command with sudo. Without root access, nw uses TCP and shows only the hop count. It is not supported on Windows.",
    },
    issues: { fa: "این موارد را درست کنید", en: "Fix these first" },
    howToRead: { fa: "خروجی را چگونه بخوانیم", en: "How to read the result" },
    exitCodes: { fa: "کد خروج", en: "Exit codes" },
    installTitle: { fa: "نصب nw", en: "Install nw" },
    installGo: {
        fa: "اگر Go نصب دارید، این فرمان کافی است. فایل در پوشه ‎$(go env GOPATH)/bin‎ (معمولا ‎~/go/bin‎) قرار می‌گیرد.",
        en: "If you have Go, this one command is enough. The file goes to $(go env GOPATH)/bin, usually ~/go/bin.",
    },
    installOther: {
        fa: "روش‌های دیگر (بسته‌های آماده برای لینوکس، macOS و ویندوز، و نصب‌کننده‌ها) در صفحه نصب nwrk.ir هستند.",
        en: "Other ways (ready-made builds for Linux, macOS, and Windows, and the installers) are on the nwrk.ir install page.",
    },
    installWarning: {
        fa: "نصب‌کننده‌ها یک اسکریپت را از اینترنت می‌گیرند و اجرا می‌کنند. پیش از اجرا، اسکریپت را باز کنید و بخوانید.",
        en: "The installers download a script and run it. Open and read the script before you run it.",
    },
    installLink: { fa: "صفحه نصب nwrk.ir", en: "nwrk.ir install page" },
    note: {
        fa: "این صفحه فقط فرمان را می‌سازد. هیچ بررسی را اجرا نمی‌کند و هیچ داده‌ای نمی‌فرستد. nw را خودتان روی دستگاه خود اجرا می‌کنید.",
        en: "This page only builds the command. It runs no check and sends no data. You run nw yourself, on your own device.",
    },
} as const satisfies Record<string, LocalizedText>;

export const issueMessages: Record<IssueCode, LocalizedText> = {
    "target-missing": { fa: "مقصد را بنویسید.", en: "Enter a target." },
    "target-bad": {
        fa: "مقصد نادرست است. دامنه یا نشانی IP بنویسید، بدون فاصله و نشانه‌های ویژه.",
        en: "The target is not valid. Enter a domain or an IP address, with no spaces or special characters.",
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
        name: { fa: "تشخیص اتصال (diagnose)", en: "Diagnose a connection (diagnose)" },
        what: {
            fa: "یک مقصد را لایه به لایه می‌آزماید: DNS، سپس TCP، سپس TLS، سپس HTTP. نخستین لایه‌ای را که خراب است نشان می‌دهد.",
            en: "Tests a destination layer by layer: DNS, then TCP, then TLS, then HTTP. It names the first layer that fails.",
        },
        read: [
            {
                fa: "در بخش خلاصه، هر لایه ok، FAIL، partial، skipped یا not run است.",
                en: "In the summary, each layer is ok, FAIL, partial, skipped, or not run.",
            },
            {
                fa: "نخستین لایه‌ای که ok نیست را پیدا کنید. لایه‌های پس از آن skipped هستند و دلیلش کنارشان آمده.",
                en: "Find the first layer that is not ok. The layers after it are skipped, and the reason is next to each one.",
            },
            {
                fa: "بخش فرضیه‌ها علت‌های ممکن را با اطمینان کم، متوسط یا زیاد می‌گوید. حکم قطعی نیستند.",
                en: "The hypotheses section lists possible causes with low, medium, or high confidence. They are not verdicts.",
            },
        ],
        exit: {
            fa: "۰: مشکلی نبود. ۱: خطا یا هشدار. ۲: فرمان نادرست. ۱۳۰: با Ctrl-C متوقف شد.",
            en: "0: no problem. 1: an error or a warning. 2: wrong usage. 130: stopped with Ctrl-C.",
        },
    },
    doctor: {
        name: { fa: "بررسی دستگاه و منطقه (doctor)", en: "Check this device and region (doctor)" },
        what: {
            fa: "نخست شبکه همین دستگاه را می‌خواند (بدون فرستادن بسته). سپس برای هدف‌های مرجع داخلی و خارجی یک درخواست HTTPS می‌فرستد. با --region ir هدف‌های ایران به کار می‌روند.",
            en: "First reads the network setup of this device (it sends no packets). Then it sends one HTTPS request to each domestic and international reference target. With --region ir, it uses the Iran targets.",
        },
        read: [
            {
                fa: "حکم local یعنی مشکل از همین دستگاه است.",
                en: "The verdict local means the problem is on this device.",
            },
            {
                fa: "حکم domestic یعنی هدف‌های داخلی خراب‌اند.",
                en: "The verdict domestic means the domestic targets fail.",
            },
            {
                fa: "حکم international یعنی هدف‌های خارجی خراب‌اند ولی داخلی‌ها سالم‌اند.",
                en: "The verdict international means the international targets fail while the domestic ones work.",
            },
            {
                fa: "حکم‌های دیگر: healthy، upstream و partial.",
                en: "The other verdicts are healthy, upstream, and partial.",
            },
        ],
        exit: {
            fa: "۰: سالم. ۱: مشکل. ۲: فرمان نادرست. ۱۳۰: با Ctrl-C متوقف شد.",
            en: "0: healthy. 1: a problem. 2: wrong usage. 130: stopped with Ctrl-C.",
        },
    },
    dns: {
        name: { fa: "آزمون DNS (test dns)", en: "DNS lookup test (test dns)" },
        what: {
            fa: "نام دامنه را با یک یا چند سرور DNS می‌پرسد و پاسخ را نشان می‌دهد. سرور می‌تواند UDP/TCP ساده، DoT (tls://) یا DoH (https://) باشد.",
            en: "Asks one or more DNS resolvers for a domain and shows the answer. A resolver can be plain UDP or TCP, DoT (tls://), or DoH (https://).",
        },
        read: [
            {
                fa: "وضعیت success، failure، skipped یا inconclusive است.",
                en: "The status is success, failure, skipped, or inconclusive.",
            },
            {
                fa: "کد خطا علت را می‌گوید. dns.nxdomain: دامنه وجود ندارد. dns.timeout: پاسخی نیامد. dns.servfail و dns.refused: سرور پاسخ نداد. dns.no_answer: دامنه هست ولی این نوع رکورد را ندارد.",
                en: "The error code names the cause. dns.nxdomain: the domain does not exist. dns.timeout: no answer came. dns.servfail and dns.refused: the resolver did not answer. dns.no_answer: the domain exists but has no record of this type.",
            },
            {
                fa: "چند سرور را کنار هم بگذارید و پاسخ‌ها را مقایسه کنید.",
                en: "Add several resolvers and compare their answers.",
            },
        ],
        exit: {
            fa: "۰: همه موفق. ۱: دست‌کم یکی ناموفق. ۲: فرمان نادرست.",
            en: "0: all succeeded. 1: at least one failed. 2: wrong usage.",
        },
    },
    tcp: {
        name: { fa: "آزمون TCP (test tcp)", en: "TCP connection test (test tcp)" },
        what: {
            fa: "تلاش می‌کند به یک دامنه و درگاه وصل شود، بدون فرستادن داده.",
            en: "Tries to open a connection to a host and port. It sends no data.",
        },
        read: [
            {
                fa: "tcp.refused: دستگاه مقصد جواب داد ولی درگاه بسته است. tcp.timeout: هیچ جوابی نیامد، شاید فایروال یا قطعی. tcp.reset: اتصال در میانه قطع شد. tcp.unreachable: مسیری به مقصد نیست.",
                en: "tcp.refused: the host answered, but the port is closed. tcp.timeout: no answer, maybe a firewall or an outage. tcp.reset: the connection was cut. tcp.unreachable: no route to the host.",
            },
        ],
        exit: {
            fa: "۰: وصل شد. ۱: ناموفق. ۲: فرمان نادرست.",
            en: "0: connected. 1: failed. 2: wrong usage.",
        },
    },
    tls: {
        name: { fa: "آزمون TLS (test tls)", en: "TLS handshake test (test tls)" },
        what: {
            fa: "دست‌دهی TLS را انجام می‌دهد و گواهی را بررسی می‌کند. درگاه پیش‌فرض ۴۴۳ است.",
            en: "Does the TLS handshake and checks the certificate. The default port is 443.",
        },
        read: [
            {
                fa: "tls.cert_expired: گواهی منقضی شده. tls.cert_untrusted: گواهی از مرجع معتبر نیست. tls.hostname_mismatch: گواهی برای این دامنه نیست.",
                en: "tls.cert_expired: the certificate has expired. tls.cert_untrusted: no trusted authority signed it. tls.hostname_mismatch: the certificate is for another name.",
            },
            {
                fa: "tls.handshake_failure و tls.reset: دست‌دهی شکست خورد یا قطع شد.",
                en: "tls.handshake_failure and tls.reset: the handshake failed or was cut.",
            },
        ],
        exit: {
            fa: "۰: موفق. ۱: ناموفق. ۲: فرمان نادرست.",
            en: "0: succeeded. 1: failed. 2: wrong usage.",
        },
    },
    http: {
        name: { fa: "آزمون HTTP (test http)", en: "HTTP request test (test http)" },
        what: {
            fa: "یک درخواست HTTP می‌فرستد و تغییر مسیرها را دنبال می‌کند. روش پیش‌فرض GET است.",
            en: "Sends one HTTP request and follows redirects. The default method is GET.",
        },
        read: [
            {
                fa: "پاسخ 404 یا 503 هم یک آزمون کامل‌شده است و کد خروج ۰ می‌دهد. وضعیت HTTP را خودتان بخوانید.",
                en: "A 404 or 503 answer is still a completed test, with exit code 0. Read the HTTP status yourself.",
            },
            {
                fa: "http.redirect_loop: تغییر مسیر حلقه شد. http.timeout: پاسخی نیامد. http.reset: اتصال قطع شد.",
                en: "http.redirect_loop: the redirects go in a circle. http.timeout: no answer. http.reset: the connection was cut.",
            },
        ],
        exit: {
            fa: "۰: آزمون انجام شد. ۱: آزمون شکست خورد. ۲: فرمان نادرست.",
            en: "0: the test completed. 1: the test failed. 2: wrong usage.",
        },
    },
    trace: {
        name: { fa: "ردیابی مسیر (path trace)", en: "Trace the path (path trace)" },
        what: {
            fa: "ping، traceroute و نکته‌های MTU را برای یک مقصد انجام می‌دهد.",
            en: "Does ping, traceroute, and MTU hints for a destination.",
        },
        read: [
            {
                fa: "نبودن پاسخ ICMP از یک روتر ثابت نمی‌کند که آن روتر خراب است. بسیاری از روترها پاسخ نمی‌دهند.",
                en: "A missing ICMP reply does not prove that a router is broken. Many routers do not answer.",
            },
            {
                fa: "برای دیدن روترها، فرمان را با sudo اجرا کنید. بدون آن، روش TCP فقط تعداد گام‌ها را می‌دهد.",
                en: "To list the routers, run the command with sudo. Without it, the TCP method gives only the hop count.",
            },
        ],
        exit: {
            fa: "۰: مقصد پاسخ داد. ۱: مقصد پاسخ نداد. ۲: فرمان نادرست یا روش مجاز نیست.",
            en: "0: the destination answered. 1: it did not. 2: wrong usage, or the method is not allowed.",
        },
    },
    interference: {
        name: {
            fa: "نشانه‌های دست‌کاری (security interference)",
            en: "Signs of interference (security interference)",
        },
        what: {
            fa: "پاسخ چند سرور DNS را مقایسه می‌کند، TLS را با نام‌های مختلف سرور می‌آزماید و HTTP را با HTTPS می‌سنجد، تا نشانه‌های دست‌کاری پیدا شود.",
            en: "Compares the answers of several DNS resolvers, tests TLS with different server names, and compares HTTP with HTTPS, to find signs of tampering.",
        },
        read: [
            {
                fa: "نتیجه یک یافته با کد است، مانند DNS_ANSWER_MISMATCH یا TLS_SNI_DEPENDENT_FAILURE، همراه با درجه اطمینان.",
                en: "The result is a finding with a code, such as DNS_ANSWER_MISMATCH or TLS_SNI_DEPENDENT_FAILURE, and a confidence level.",
            },
            {
                fa: "اطمینان از یک اندازه‌گیری هرگز «زیاد» نمی‌شود. یافته نشانه است، نه اثبات.",
                en: "One measurement never gives high confidence. A finding is a sign, not proof.",
            },
            {
                fa: "نبودن یافته به معنای «همه‌چیز سالم است» نیست.",
                en: "No finding does not mean that all is clear.",
            },
        ],
        exit: {
            fa: "مانند diagnose: ۰ بدون خطا یا هشدار، ۱ با خطا یا هشدار، ۲ فرمان نادرست.",
            en: "Same as diagnose: 0 with no error or warning, 1 with one, 2 wrong usage.",
        },
    },
    network: {
        name: {
            fa: "نمایش شبکه این دستگاه (network show)",
            en: "Show this device's network (network show)",
        },
        what: {
            fa: "رابط‌ها، مسیرها، سرورهای DNS و پروکسی همین دستگاه را نشان می‌دهد. فقط می‌خواند و چیزی نمی‌فرستد.",
            en: "Shows the interfaces, routes, DNS servers, and proxies of this device. It only reads and sends nothing.",
        },
        read: [
            {
                fa: "خروجی نشانی‌های دستگاه شما را دارد. پیش از گذاشتن آن در گزارش یا پیام، نشانی‌ها را پاک کنید.",
                en: "The output has the addresses of your device. Remove them before you paste the output in a report or a message.",
            },
            {
                fa: "زیرفرمان‌ها: interfaces، routes (نه روی ویندوز)، dns-config و proxy.",
                en: "Subcommands: interfaces, routes (not on Windows), dns-config, and proxy.",
            },
        ],
        exit: {
            fa: "۰: انجام شد. ۲: فرمان نادرست.",
            en: "0: done. 2: wrong usage.",
        },
    },
    reach: {
        name: { fa: "دسترسی به چند مقصد (reach)", en: "Reach a set of endpoints (reach)" },
        what: {
            fa: "چند مقصد را درخواست می‌کند و می‌گوید خرابی از سمت سرور است یا از دست‌کاری شبکه.",
            en: "Requests a set of endpoints and says whether a failure looks like a server-side restriction or network interference.",
        },
        read: [
            {
                fa: "REACH_SERVER_SIDE_RESTRICTION: سرور پاسخ 403 یا 451 داد. محدودیت از سمت سرور است.",
                en: "REACH_SERVER_SIDE_RESTRICTION: the server answered 403 or 451. The limit is on the server side.",
            },
            {
                fa: "REACH_NETWORK_INTERFERENCE: اتصال قطع شد، زمان تمام شد، دست‌دهی شکست خورد یا نشانی خصوصی آمد. اطمینان هرگز «زیاد» نیست.",
                en: "REACH_NETWORK_INTERFERENCE: the connection was reset, timed out, failed the handshake, or got a private address. Confidence is never high.",
            },
        ],
        exit: {
            fa: "مانند diagnose.",
            en: "Same as diagnose.",
        },
    },
};
