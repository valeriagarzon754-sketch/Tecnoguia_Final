
const Marco = ({ children }) => (
  <svg viewBox="0 0 200 140" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
    {children}
  </svg>
);

const Internet = () => (
  <Marco>
    <circle cx="100" cy="70" r="50" fill="#15438C" />
    <ellipse cx="100" cy="70" rx="22" ry="50" fill="none" stroke="#EAF1FB" strokeWidth="3" />
    <line x1="50" y1="70" x2="150" y2="70" stroke="#EAF1FB" strokeWidth="3" />
    <path d="M58 48 H142 M58 92 H142" stroke="#EAF1FB" strokeWidth="2.5" fill="none" />
    <circle cx="160" cy="26" r="9" fill="#F27423" />
    <circle cx="36" cy="112" r="7" fill="#F27423" />
  </Marco>
);

const WiFi = () => (
  <Marco>
    <path d="M30 50 Q100 -5 170 50" fill="none" stroke="#15438C" strokeWidth="10" strokeLinecap="round" />
    <path d="M55 75 Q100 35 145 75" fill="none" stroke="#15438C" strokeWidth="10" strokeLinecap="round" />
    <path d="M78 98 Q100 78 122 98" fill="none" stroke="#15438C" strokeWidth="10" strokeLinecap="round" />
    <circle cx="100" cy="118" r="8" fill="#F27423" />
  </Marco>
);

const Bluetooth = () => (
  <Marco>
    <path
      d="M78 52 L122 92 L100 112 V28 L122 48 L78 88"
      fill="none"
      stroke="#15438C"
      strokeWidth="9"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    <circle cx="150" cy="40" r="8" fill="#F27423" />
    <circle cx="48" cy="100" r="8" fill="#F27423" />
  </Marco>
);

const WhatsApp = () => (
  <Marco>
    <path
      d="M100 22 a48 48 0 1 0 -38 76 l-10 18 l24 -8 a48 48 0 0 0 24 -86z"
      fill="#25D366"
    />
    <circle cx="80" cy="60" r="6" fill="#fff" />
    <circle cx="100" cy="60" r="6" fill="#fff" />
    <circle cx="120" cy="60" r="6" fill="#fff" />
  </Marco>
);

const Facebook = () => (
  <Marco>
    <rect x="55" y="16" width="90" height="108" rx="22" fill="#1877F2" />
    <text x="100" y="104" textAnchor="middle" fontSize="88" fontWeight="700" fill="#fff" fontFamily="Arial, sans-serif">
      f
    </text>
  </Marco>
);

const Instagram = () => (
  <Marco>
    <defs>
      <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#F58529" />
        <stop offset="50%" stopColor="#DD2A7B" />
        <stop offset="100%" stopColor="#8134AF" />
      </linearGradient>
    </defs>
    <rect x="50" y="16" width="100" height="108" rx="30" fill="url(#ig-grad)" />
    <circle cx="100" cy="70" r="26" fill="none" stroke="#fff" strokeWidth="9" />
    <circle cx="144" cy="36" r="6" fill="#fff" />
  </Marco>
);

const TikTok = () => (
  <Marco>
    <rect x="55" y="16" width="90" height="108" rx="20" fill="#111827" />
    <text x="103" y="100" textAnchor="middle" fontSize="80" fill="#FE2C55">♪</text>
    <text x="97" y="96" textAnchor="middle" fontSize="80" fill="#25F4EE">♪</text>
  </Marco>
);

const YouTube = () => (
  <Marco>
    <rect x="28" y="36" width="144" height="68" rx="20" fill="#FF0000" />
    <path d="M88 54 L122 70 L88 86 Z" fill="#fff" />
  </Marco>
);

const Correo = () => (
  <Marco>
    <rect x="38" y="40" width="124" height="82" rx="10" fill="#fff" stroke="#15438C" strokeWidth="4" />
    <path d="M42 46 L100 90 L158 46" fill="none" stroke="#15438C" strokeWidth="4" strokeLinejoin="round" />
    <text x="100" y="128" textAnchor="middle" fontSize="12" fill="#65748B" fontFamily="Arial, sans-serif">
      nombre@correo.com
    </text>
  </Marco>
);

const Contrasena = () => (
  <Marco>
    <path d="M74 66 V50 a26 26 0 0 1 52 0 V66" fill="none" stroke="#15438C" strokeWidth="9" />
    <rect x="58" y="64" width="84" height="60" rx="12" fill="#15438C" />
    <circle cx="100" cy="90" r="8" fill="#F27423" />
    <rect x="96" y="94" width="8" height="14" fill="#F27423" />
  </Marco>
);

const Nube = () => (
  <Marco>
    <path
      d="M55 102 Q28 102 30 78 Q32 58 58 60 Q62 34 92 38 Q120 42 122 68 Q150 62 154 90 Q156 104 132 104 Z"
      fill="#15438C"
    />
    <path d="M100 124 V84 M88 96 L100 84 L112 96" fill="none" stroke="#F27423" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </Marco>
);

const VPN = () => (
  <Marco>
    <path d="M100 18 L152 38 V82 Q152 116 100 132 Q48 116 48 82 V38 Z" fill="#15438C" />
    <path d="M76 78 L95 97 L126 62" fill="none" stroke="#F27423" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
  </Marco>
);

const Phishing = () => (
  <Marco>
    <rect x="28" y="48" width="96" height="62" rx="8" fill="#fff" stroke="#15438C" strokeWidth="4" />
    <path d="M28 52 L76 84 L124 52" fill="none" stroke="#15438C" strokeWidth="4" />
    <path d="M142 18 V80 Q142 98 124 98 Q112 98 116 86" fill="none" stroke="#F27423" strokeWidth="6" strokeLinecap="round" />
    <circle cx="160" cy="110" r="16" fill="#DC2626" />
    <text x="160" y="118" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff" fontFamily="Arial, sans-serif">!</text>
  </Marco>
);

const Virus = () => (
  <Marco>
    <g stroke="#DC2626" strokeWidth="6" strokeLinecap="round">
      <line x1="130" y1="70" x2="152" y2="70" />
      <line x1="70" y1="70" x2="48" y2="70" />
      <line x1="100" y1="40" x2="100" y2="16" />
      <line x1="100" y1="100" x2="100" y2="124" />
      <line x1="76" y1="46" x2="60" y2="30" />
      <line x1="124" y1="46" x2="140" y2="30" />
      <line x1="76" y1="94" x2="60" y2="110" />
      <line x1="124" y1="94" x2="140" y2="110" />
    </g>
    <circle cx="100" cy="70" r="30" fill="#DC2626" />
    <circle cx="90" cy="64" r="5" fill="#fff" />
    <circle cx="110" cy="64" r="5" fill="#fff" />
    <path d="M88 80 Q100 88 112 80" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </Marco>
);

const QR = () => (
  <Marco>
    <rect x="50" y="14" width="100" height="112" rx="10" fill="#fff" />
    <rect x="60" y="24" width="28" height="28" fill="#0B2D5C" />
    <rect x="112" y="24" width="28" height="28" fill="#0B2D5C" />
    <rect x="60" y="86" width="28" height="28" fill="#0B2D5C" />
    <rect x="66" y="30" width="16" height="16" fill="#fff" />
    <rect x="118" y="30" width="16" height="16" fill="#fff" />
    <rect x="66" y="92" width="16" height="16" fill="#fff" />
    <rect x="70" y="96" width="8" height="8" fill="#0B2D5C" />
    <rect x="122" y="30" width="8" height="8" fill="#0B2D5C" />
    <rect x="98" y="24" width="8" height="8" fill="#0B2D5C" />
    <rect x="98" y="40" width="8" height="8" fill="#0B2D5C" />
    <rect x="98" y="72" width="8" height="8" fill="#0B2D5C" />
    <rect x="112" y="60" width="8" height="8" fill="#0B2D5C" />
    <rect x="122" y="72" width="8" height="8" fill="#0B2D5C" />
    <rect x="112" y="92" width="8" height="8" fill="#0B2D5C" />
    <rect x="128" y="96" width="8" height="8" fill="#0B2D5C" />
  </Marco>
);

const App = () => (
  <Marco>
    <rect x="62" y="12" width="76" height="116" rx="14" fill="#0B2D5C" />
    <rect x="74" y="28" width="22" height="22" rx="6" fill="#25D366" />
    <rect x="104" y="28" width="22" height="22" rx="6" fill="#1877F2" />
    <rect x="74" y="58" width="22" height="22" rx="6" fill="#F27423" />
    <rect x="104" y="58" width="22" height="22" rx="6" fill="#FF0000" />
    <rect x="74" y="88" width="22" height="22" rx="6" fill="#E1306C" />
    <rect x="104" y="88" width="22" height="22" rx="6" fill="#111827" />
  </Marco>
);

export const ILUSTRACIONES = {
  internet: Internet,
  wifi: WiFi,
  bluetooth: Bluetooth,
  whatsapp: WhatsApp,
  facebook: Facebook,
  instagram: Instagram,
  tiktok: TikTok,
  youtube: YouTube,
  correo: Correo,
  contrasena: Contrasena,
  nube: Nube,
  vpn: VPN,
  phishing: Phishing,
  virus: Virus,
  qr: QR,
  app: App,
};