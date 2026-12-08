import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import QRCode from 'react-native-qrcode-svg';
import { createContext, createElement, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Animated, Dimensions, Easing, Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text as NativeText, TextInput as NativeTextInput, View,
} from 'react-native';
import { ChevronLeft, ChevronRight, Menu, Search, MapPin, SlidersHorizontal, User, Mail, Lock, Eye, ArrowRight, Bell, MessageSquare, CalendarDays, Bookmark, Contact, Settings, CircleHelp, LogOut, Heart, Share2, MapPinned } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');
const API_HOST = Constants.expoConfig?.hostUri?.split(':')[0] || 'localhost';
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || `http://${API_HOST}:3001/api`;
const DEFAULT_PROFILE_AVATAR_EMAIL = 'an@gmail.com';
const LANGUAGES = ['English', '中文', 'Deutsch', '日本語', 'Français', 'Tiếng Việt'];
const LanguageContext = createContext('English');
const APP_FONT_FAMILY = Platform.select({
  android: 'sans-serif',
  web: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
});
const HOME_EVENTS = [
  { id: 'harbor-fireworks-night', title: 'Harbor Fireworks Night', emoji: '🎆', color: '#E4DEFF', attendees: '+64 Going', daysAhead: 3, category: 'Community', venue: 'Harbor Point', distanceKm: 5.7, description: 'Watch the waterfront light up with a colorful fireworks show. Arrive early for music, food stalls, and a place by the water.' },
  { id: 'international-band-music', title: 'International Band Music Concert', emoji: '🌸', color: '#F8D4CB', attendees: '+20 Going', daysAhead: 4, category: 'Music', venue: 'City Arts Hall', distanceKm: 1.2 },
  { id: 'sunrise-yoga-park', title: 'Sunrise Yoga in the Park', emoji: '🧘', color: '#E4F3D8', attendees: '+14 Going', daysAhead: 6, category: 'Sports', venue: 'Greenway Park', distanceKm: 2.0 },
  { id: 'sunset-boat-adventure', title: 'Sunset Boat Adventure', emoji: '⛵', color: '#D7F1F4', attendees: '+28 Going', daysAhead: 8, category: 'Community', venue: 'Riverside Marina', distanceKm: 11.4, description: 'Enjoy a relaxing sunset cruise with city views, music, and time to meet other local event-goers.' },
  { id: 'jo-malone', title: 'Jo Malone', emoji: '🎡', color: '#D6E9FF', attendees: '+30 Going', daysAhead: 9, category: 'Community', venue: 'Riverside Gallery', distanceKm: 2.4 },
  { id: 'neighborhood-brunch', title: 'Neighborhood Brunch Social', emoji: '🥐', color: '#FCE4D1', attendees: '+27 Going', daysAhead: 10, category: 'Food', venue: 'Juniper Kitchen', distanceKm: 12.5 },
  { id: 'street-food-night', title: 'Street Food Night Market', emoji: '🍜', color: '#FFE6C9', attendees: '+38 Going', daysAhead: 12, category: 'Food', venue: 'Market Lane', distanceKm: 3.8 },
  { id: 'skydiving-experience', title: 'Tandem Skydiving Experience', emoji: '🪂', color: '#FCE4D7', attendees: '+16 Going', daysAhead: 14, category: 'Sports', venue: 'Skyline Adventure Center', distanceKm: 24.6, description: 'Join a guided tandem skydiving experience with a certified instructor. Check the organizer’s requirements before booking.' },
  { id: 'city-food-festival', title: 'City Food Festival', emoji: '🥗', color: '#D7F2E7', attendees: '+18 Going', daysAhead: 15, category: 'Food', venue: 'Old Town Square', distanceKm: 3.1 },
  { id: 'indie-art-walk', title: 'Indie Art Walk', emoji: '🎨', color: '#F6DCEB', attendees: '+21 Going', daysAhead: 18, category: 'Art', venue: 'Warehouse Art District', distanceKm: 5.4 },
  { id: 'makers-fair', title: 'Weekend Makers Fair', emoji: '🪴', color: '#D7F2E7', attendees: '+24 Going', daysAhead: 20, category: 'Community', venue: 'Foundry Courtyard', distanceKm: 16.8 },
  { id: 'mountain-summit-adventure', title: 'Mountain Summit Adventure', emoji: '⛰️', color: '#E4F0DF', attendees: '+37 Going', daysAhead: 21, category: 'Sports', venue: 'Pine Ridge Mountain Trail', distanceKm: 34.2, description: 'Spend the day on a guided mountain trail with scenic viewpoints and a friendly group pace.' },
  { id: 'live-jazz-night', title: 'Live Jazz Night', emoji: '🎷', color: '#E8DFFD', attendees: '+25 Going', daysAhead: 22, category: 'Music', venue: 'Blue Note Club', distanceKm: 4.8 },
  { id: 'community-run-club', title: 'Community 5K Run', emoji: '🏃', color: '#D9ECFF', attendees: '+32 Going', daysAhead: 25, category: 'Sports', venue: 'Lakeside Trail', distanceKm: 7.6 },
  { id: 'weekend-sports-festival', title: 'Weekend Sports Festival', emoji: '⚽', color: '#DBEAFE', attendees: '+42 Going', daysAhead: 28, category: 'Sports', venue: 'Central Sports Park', distanceKm: 6.5 },
  { id: 'rooftop-acoustic', title: 'Rooftop Acoustic Sessions', emoji: '🎸', color: '#E8DEFF', attendees: '+19 Going', daysAhead: 31, category: 'Music', venue: 'Skyline Rooftop', distanceKm: 9.2 },
  { id: 'city-cafe-week', title: 'City Cafe Week', emoji: '☕', color: '#FDE7CF', attendees: '+16 Going', daysAhead: 35, category: 'Cafe', venue: 'The Coffee Quarter', distanceKm: 8.3 },
  { id: 'outdoor-cinema', title: 'Outdoor Cinema Under the Stars', emoji: '🎬', color: '#DDE4FF', attendees: '+45 Going', daysAhead: 38, category: 'Art', venue: 'Hilltop Amphitheater', distanceKm: 23.4 },
  { id: 'regional-cycling-day', title: 'Regional Cycling Day', emoji: '🚴', color: '#D8F1EB', attendees: '+51 Going', daysAhead: 42, category: 'Sports', venue: 'North Country Trail', distanceKm: 31.7 },
];
const MAP_CATEGORIES = {
  Sports: { search: 'sports courts and sports centers', emoji: '⚽', color: '#8E68F6' },
  Music: { search: 'live music venues and concerts', emoji: '♫', color: '#FF9B5F' },
  Food: { search: 'restaurants and food places', emoji: '⌂', color: '#29CDB3' },
  Cafe: { search: 'cafes and coffee shops', emoji: '☕', color: '#B7794B' },
};
const EVENT_CATEGORY_STYLES = {
  Sports: { background: '#F1EDFF', color: '#7054D4' },
  Music: { background: '#FFF0E8', color: '#C66D3C' },
  Food: { background: '#E8F7F1', color: '#278B70' },
  Cafe: { background: '#F5EFEA', color: '#976743' },
  Community: { background: '#EAF2FF', color: '#5073B8' },
  Art: { background: '#FCECF4', color: '#B44F81' },
};

function getEventDate(daysAhead, fromDate = new Date()) {
  const date = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  date.setDate(date.getDate() + daysAhead);
  return date;
}

function getDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function createAccountProfile() {
  return {
    about: '',
    interests: '',
    following: Math.floor(Math.random() * 900) + 100,
    followers: Math.floor(Math.random() * 900) + 100,
    avatarImage: null,
  };
}

function normalizeAccountProfile(value) {
  const saved = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const defaults = createAccountProfile();
  const savedAbout = typeof saved.about === 'string' ? saved.about : '';
  const savedInterests = typeof saved.interests === 'string' ? saved.interests : '';
  return {
    about: savedAbout === 'Discovering great events, live music and new places around the city.' ? '' : savedAbout,
    interests: ['Play game', 'Games Online,Concert,Music,Art,Movie,Others'].includes(savedInterests) ? '' : savedInterests,
    following: Number.isInteger(saved.following) ? saved.following : defaults.following,
    followers: Number.isInteger(saved.followers) ? saved.followers : defaults.followers,
    avatarImage: typeof saved.avatarImage === 'string' ? saved.avatarImage : null,
  };
}

const translations = {
  'Explore Upcoming and\nNearby Events': ['Explore Upcoming and\nNearby Events', '探索即将举行的\n附近活动', 'Entdecke kommende und\nnahe Veranstaltungen', '近くの開催予定\nイベントを探す', 'Découvrez les événements\nà venir près de vous', 'Khám phá sự kiện\nsắp diễn ra gần bạn'],
  'Web Have Modern Events\nCalendar Feature': ['Web Have Modern Events\nCalendar Feature', '我们有现代化的\n活动日历功能', 'Moderne Kalenderfunktion\nfür Veranstaltungen', '最新イベント\nカレンダー機能', 'Calendrier moderne\ndes événements', 'Lịch sự kiện hiện đại'],
  'To Look Up More Events or\nActivities Nearby By Map': ['To Look Up More Events or\nActivities Nearby By Map', '通过地图查找更多\n附近活动', 'Finde weitere Veranstaltungen\nin der Nähe auf der Karte', '地図で近くのイベントや\nアクティビティを検索', 'Trouvez des événements\nà proximité sur la carte', 'Tìm sự kiện và hoạt động\ngần bạn trên bản đồ'],
  'In publishing and graphic design, Lorem is\na placeholder text commonly': ['In publishing and graphic design, Lorem is\na placeholder text commonly', 'Lorem 是出版和\n平面设计中常用的占位文本', 'Lorem ist ein häufig verwendeter\nPlatzhaltertext im Design', 'Lorem は出版やデザインで\nよく使われる仮テキストです', 'Lorem est un texte fictif\ncouramment utilisé en design', 'Lorem là văn bản giữ chỗ\nthường dùng trong thiết kế'],
  'Skip': ['Skip', '跳过', 'Überspringen', 'スキップ', 'Passer', 'Bỏ qua'],
  'Next': ['Next', '下一步', 'Weiter', '次へ', 'Suivant', 'Tiếp'],
  'Calendar': ['Calendar', '日历', 'Kalender', 'カレンダー', 'Calendrier', 'Lịch'],
  'March 2021': ['March 2021', '2021年3月', 'März 2021', '2021年3月', 'Mars 2021', 'Tháng 3 năm 2021'],
  'Sun': ['Sun', '周日', 'So', '日', 'Dim', 'CN'],
  'Mon': ['Mon', '周一', 'Mo', '月', 'Lun', 'T2'],
  'Tue': ['Tue', '周二', 'Di', '火', 'Mar', 'T3'],
  'Wed': ['Wed', '周三', 'Mi', '水', 'Mer', 'T4'],
  'Thu': ['Thu', '周四', 'Do', '木', 'Jeu', 'T5'],
  'Fri': ['Fri', '周五', 'Fr', '金', 'Ven', 'T6'],
  'Sat': ['Sat', '周六', 'Sa', '土', 'Sam', 'T7'],
  'SUN, 15TH MARCH 2021': ['SUN, 15TH MARCH 2021', '2021年3月15日 周日', 'SO., 15. MÄRZ 2021', '2021年3月15日（日）', 'DIM. 15 MARS 2021', 'CN, 15 THÁNG 3, 2021'],
  'Current Location': ['Current Location', '当前位置', 'Aktueller Standort', '現在地', 'Emplacement actuel', 'Vị trí hiện tại'],
  'Set your location': ['Set your location', '设置你的位置', 'Standort festlegen', '場所を設定', 'Définir votre emplacement', 'Đặt vị trí của bạn'],
  'Tap to choose an address': ['Tap to choose an address', '点击选择地址', 'Tippen, um eine Adresse auszuwählen', 'タップして住所を選択', 'Touchez pour choisir une adresse', 'Chạm để chọn địa chỉ'],
  'Selected location': ['Selected location', '已选位置', 'Ausgewählter Standort', '選択した場所', 'Emplacement sélectionné', 'Vị trí đã chọn'],
  'Cafe': ['Cafe', '咖啡馆', 'Café', 'カフェ', 'Café', 'Quán cà phê'],
  'Upcoming Events': ['Upcoming Events', '即将举行的活动', 'Kommende Veranstaltungen', '開催予定のイベント', 'Événements à venir', 'Sự kiện sắp tới'],
  'See All': ['See All', '查看全部', 'Alle ansehen', 'すべて見る', 'Voir tout', 'Xem tất cả'],
  'See All +': ['See All +', '查看全部 +', 'Alle ansehen +', 'すべて見る +', 'Voir tout +', 'Xem tất cả +'],
  'Sports': ['Sports', '运动', 'Sport', 'スポーツ', 'Sports', 'Thể thao'],
  'Music': ['Music', '音乐', 'Musik', '音楽', 'Musique', 'Âm nhạc'],
  'Food': ['Food', '美食', 'Essen', '食べ物', 'Cuisine', 'Ẩm thực'],
  'Invite your friends': ['Invite your friends', '邀请你的朋友', 'Lade deine Freunde ein', '友達を招待', 'Invitez vos amis', 'Mời bạn bè'],
  'Get 52% Ticket': ['Get 52% Ticket', '门票享52%优惠', 'Erhalte 52 % Rabatt auf Tickets', 'チケット52%割引', 'Obtenez 52 % de réduction', 'Nhận vé giảm 52%'],
  'INVITE': ['INVITE', '邀请', 'EINLADEN', '招待', 'INVITER', 'MỜI'],
  'Nearby You': ['Nearby You', '你附近', 'In deiner Nähe', '近くのスポット', 'Près de vous', 'Gần bạn'],
  'Explore': ['Explore', '探索', 'Entdecken', '見つける', 'Explorer', 'Khám phá'],
  'Event Details': ['Event Details', '活动详情', 'Veranstaltungsdetails', 'イベント詳細', 'Détails de l’événement', 'Chi tiết sự kiện'],
  'Invite': ['Invite', '邀请', 'Einladen', '招待', 'Inviter', 'Mời'],
  'Organizer': ['Organizer', '组织者', 'Veranstalter', '主催者', 'Organisateur', 'Người tổ chức'],
  'Follow': ['Follow', '关注', 'Folgen', 'フォロー', 'Suivre', 'Theo dõi'],
  'About Event': ['About Event', '关于活动', 'Über die Veranstaltung', 'イベントについて', 'À propos', 'Về sự kiện'],
  'BUY TICKET  $120': ['BUY TICKET  $120', '购买门票  $120', 'TICKET KAUFEN  $120', 'チケットを購入  $120', 'ACHETER UN BILLET  $120', 'MUA VÉ  $120'],
  'Find events nearby...': ['Find events nearby...', '查找附近活动...', 'Veranstaltungen in der Nähe finden...', '近くのイベントを検索...', 'Trouver des événements à proximité...', 'Tìm sự kiện gần đây...'],
  'Search': ['Search', '搜索', 'Suche', '検索', 'Rechercher', 'Tìm kiếm'],
  'Search...': ['Search...', '搜索...', 'Suchen...', '検索...', 'Rechercher...', 'Tìm kiếm...'],
  'No Upcoming Event': ['No Upcoming Event', '暂无即将举行的活动', 'Keine bevorstehende Veranstaltung', '開催予定のイベントはありません', 'Aucun événement à venir', 'Chưa có sự kiện sắp tới'],
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit': ['Lorem ipsum dolor sit amet, consectetur adipiscing elit', '暂无即将举行的活动，请稍后再来查看', 'Zurzeit gibt es keine Veranstaltungen. Schau später wieder vorbei.', '現在、開催予定のイベントはありません', 'Aucun événement pour le moment. Revenez bientôt.', 'Hiện chưa có sự kiện. Hãy quay lại sau nhé.'],
  'EXPLORE EVENTS': ['EXPLORE EVENTS', '探索活动', 'EVENTS ENTDECKEN', 'イベントを探す', 'EXPLORER LES ÉVÉNEMENTS', 'KHÁM PHÁ SỰ KIỆN'],
  'Events': ['Events', '活动', 'Veranstaltungen', 'イベント', 'Événements', 'Sự kiện'],
  'UPCOMING': ['UPCOMING', '即将举行', 'BEVORSTEHEND', '開催予定', 'À VENIR', 'SẮP TỚI'],
  'PAST EVENTS': ['PAST EVENTS', '往期活动', 'VERGANGENE EVENTS', '過去のイベント', 'ÉVÉNEMENTS PASSÉS', 'ĐÃ DIỄN RA'],
  'Filter': ['Filter', '筛选', 'Filter', '絞り込み', 'Filtrer', 'Lọc'],
  'Category': ['Category', '类别', 'Kategorie', 'カテゴリー', 'Catégorie', 'Danh mục'],
  'Time & Date': ['Time & Date', '时间和日期', 'Zeit & Datum', '日時', 'Date et heure', 'Thời gian & ngày'],
  'Today': ['Today', '今天', 'Heute', '今日', 'Aujourd’hui', 'Hôm nay'],
  'Tomorrow': ['Tomorrow', '明天', 'Morgen', '明日', 'Demain', 'Ngày mai'],
  'This week': ['This week', '本周', 'Diese Woche', '今週', 'Cette semaine', 'Tuần này'],
  'Choose from calendar': ['Choose from calendar', '从日历中选择', 'Im Kalender auswählen', 'カレンダーから選択', 'Choisir dans le calendrier', 'Chọn từ lịch'],
  'Location': ['Location', '地点', 'Standort', '場所', 'Lieu', 'Địa điểm'],
  'Select price range': ['Select price range', '选择价格范围', 'Preisspanne auswählen', '価格帯を選択', 'Sélectionner une fourchette de prix', 'Chọn khoảng giá'],
  'RESET': ['RESET', '重置', 'ZURÜCKSETZEN', 'リセット', 'RÉINITIALISER', 'ĐẶT LẠI'],
  'APPLY': ['APPLY', '应用', 'ANWENDEN', '適用', 'APPLIQUER', 'ÁP DỤNG'],
  'Settings': ['Settings', '设置', 'Einstellungen', '設定', 'Paramètres', 'Cài đặt'],
  'Appearance': ['Appearance', '外观', 'Erscheinungsbild', '外観', 'Apparence', 'Giao diện'],
  'Dark mode': ['Dark mode', '深色模式', 'Dunkler Modus', 'ダークモード', 'Mode sombre', 'Giao diện tối'],
  'Light mode': ['Light mode', '浅色模式', 'Heller Modus', 'ライトモード', 'Mode clair', 'Giao diện sáng'],
  'Choose your app appearance': ['Choose your app appearance', '选择应用外观', 'Wähle das Erscheinungsbild der App', 'アプリの外観を選択', 'Choisissez l’apparence de l’application', 'Chọn giao diện ứng dụng'],
  'Language': ['Language', '语言', 'Sprache', '言語', 'Langue', 'Ngôn ngữ'],
  'My Profile': ['My Profile', '我的资料', 'Mein Profil', 'マイプロフィール', 'Mon profil', 'Hồ sơ của tôi'],
  'Notification': ['Notification', '通知', 'Benachrichtigung', '通知', 'Notification', 'Thông báo'],
  'Massage': ['Massage', '消息', 'Nachrichten', 'メッセージ', 'Messages', 'Tin nhắn'],
  'Schedule': ['Schedule', '日程', 'Zeitplan', '予定', 'Programme', 'Lịch trình'],
  'Bookmark': ['Bookmark', '收藏', 'Lesezeichen', 'ブックマーク', 'Favoris', 'Đã lưu'],
  'Contact Us': ['Contact Us', '联系我们', 'Kontaktiere uns', 'お問い合わせ', 'Contactez-nous', 'Liên hệ'],
  'Help & FAQs': ['Help & FAQs', '帮助与常见问题', 'Hilfe & FAQs', 'ヘルプとFAQ', 'Aide et FAQ', 'Trợ giúp & FAQ'],
  'Sign Out': ['Sign Out', '退出登录', 'Abmelden', 'ログアウト', 'Déconnexion', 'Đăng xuất'],
  'Upgrade Pro': ['Upgrade Pro', '升级专业版', 'Auf Pro upgraden', 'Proにアップグレード', 'Passer à Pro', 'Nâng cấp Pro'],
  'Sign in': ['Sign in', '登录', 'Anmelden', 'ログイン', 'Se connecter', 'Đăng nhập'],
  'Sign up': ['Sign up', '注册', 'Registrieren', '新規登録', 'S’inscrire', 'Đăng ký'],
  'Your password': ['Your password', '密码', 'Dein Passwort', 'パスワード', 'Votre mot de passe', 'Mật khẩu'],
  'Full name': ['Full name', '姓名', 'Vollständiger Name', '氏名', 'Nom complet', 'Họ và tên'],
  'Confirm password': ['Confirm password', '确认密码', 'Passwort bestätigen', 'パスワードを確認', 'Confirmer le mot de passe', 'Xác nhận mật khẩu'],
  'Remember Me': ['Remember Me', '记住我', 'Angemeldet bleiben', 'ログイン状態を保持', 'Se souvenir de moi', 'Ghi nhớ đăng nhập'],
  'Forgot Password?': ['Forgot Password?', '忘记密码？', 'Passwort vergessen?', 'パスワードを忘れた場合', 'Mot de passe oublié ?', 'Quên mật khẩu?'],
  'PLEASE WAIT': ['PLEASE WAIT', '请稍候', 'BITTE WARTEN', 'お待ちください', 'VEUILLEZ PATIENTER', 'VUI LÒNG ĐỢI'],
  'SIGN IN': ['SIGN IN', '登录', 'ANMELDEN', 'ログイン', 'SE CONNECTER', 'ĐĂNG NHẬP'],
  'SIGN UP': ['SIGN UP', '注册', 'REGISTRIEREN', '登録', 'S’INSCRIRE', 'ĐĂNG KÝ'],
  'OR': ['OR', '或', 'ODER', 'または', 'OU', 'HOẶC'],
  'Login with Google': ['Login with Google', '使用 Google 登录', 'Mit Google anmelden', 'Googleでログイン', 'Se connecter avec Google', 'Đăng nhập bằng Google'],
  'Login with Facebook': ['Login with Facebook', '使用 Facebook 登录', 'Mit Facebook anmelden', 'Facebookでログイン', 'Se connecter avec Facebook', 'Đăng nhập bằng Facebook'],
  'Don\'t have an account? ': ['Don\'t have an account? ', '还没有账号？', 'Noch kein Konto? ', 'アカウントをお持ちでないですか？', 'Vous n’avez pas de compte ? ', 'Chưa có tài khoản? '],
  'Already have an account? ': ['Already have an account? ', '已有账号？', 'Du hast bereits ein Konto? ', 'すでにアカウントをお持ちですか？', 'Vous avez déjà un compte ? ', 'Đã có tài khoản? '],
  'Verification': ['Verification', '验证', 'Verifizierung', '認証', 'Vérification', 'Xác minh'],
  'CONTINUE': ['CONTINUE', '继续', 'WEITER', '続行', 'CONTINUER', 'TIẾP TỤC'],
  'Reset Password': ['Reset Password', '重置密码', 'Passwort zurücksetzen', 'パスワードをリセット', 'Réinitialiser le mot de passe', 'Đặt lại mật khẩu'],
  'SEND': ['SEND', '发送', 'SENDEN', '送信', 'ENVOYER', 'GỬI'],
};

function localizeText(value, language) {
  if (typeof value !== 'string' || language === 'English') return value;
  const translation = translations[value];
  return translation?.[LANGUAGES.indexOf(language)] || value;
}

function Text({ children, ...props }) {
  const language = useContext(LanguageContext);
  const translatedChildren = Array.isArray(children)
    ? children.map(child => typeof child === 'string' ? localizeText(child, language) : child)
    : localizeText(children, language);
  return <NativeText {...props} style={[APP_FONT_FAMILY ? { fontFamily: APP_FONT_FAMILY } : null, props.style]}>{translatedChildren}</NativeText>;
}

function TextInput({ placeholder, style, ...props }) {
  const language = useContext(LanguageContext);
  return <NativeTextInput {...props} placeholder={localizeText(placeholder, language)} style={[APP_FONT_FAMILY ? { fontFamily: APP_FONT_FAMILY } : null, style]} />;
}

async function requestAuth(path, body, token) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Cannot connect to the API server. Make sure the backend is running on port 3001.');
    }
    throw error;
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Authentication request failed.');
  return data;
}

function Splash() {
  return (
    <View style={styles.splash}>
      <View style={styles.logoRow}>
        <View style={styles.logoMark}><View style={styles.logoCut} /></View>
        <Text style={styles.logoText}>Venti<Text style={styles.logoAccent}>Hub</Text></Text>
      </View>
    </View>
  );
}

function EventCard({ title, color, emoji, compact = false }) {
  return (
    <View style={[styles.eventCard, compact && styles.eventCardCompact, { backgroundColor: color }]}>
      <View style={styles.eventImage}><Text style={styles.eventEmoji}>{emoji}</Text></View>
      <Text numberOfLines={2} style={styles.eventTitle}>{title}</Text>
      <View style={styles.attendees}><View style={styles.avatar}><Text>👩</Text></View><Text style={styles.attendeeText}> +5 Going</Text></View>
    </View>
  );
}

function DiscoverScreen() {
  return (
    <View style={styles.phoneContent}>
      <View style={styles.headerCard}>
        <View style={styles.profileRow}>
          <View style={styles.menuBtn}><Menu size={20} color="#fff" /></View>
          <View style={styles.location}><Text style={styles.locationSmall}>Current Location</Text><Text style={styles.locationBig}>New York, USA⌄</Text></View>
          <View style={styles.profileBtn}><View style={styles.profileInner}><User size={16} color="#fff" /></View></View>
        </View>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}><Search size={14} color="#98A2FF" /><TextInput placeholder="Search..." placeholderTextColor="#B1B6C7" style={styles.searchInputInline}/></View>
          <View style={styles.filterBtn}><SlidersHorizontal size={16} color="#fff" /></View>
        </View>
        <View style={styles.pills}>
          <View style={styles.pillOrange}><MapPin size={11} color="#fff" /><Text style={styles.pillText}>Events</Text></View>
          <View style={styles.pillRed}><Text style={styles.pillText}>♮ Music</Text></View>
          <View style={styles.pillGreen}><Text style={styles.pillText}>⌂ Food</Text></View>
        </View>
        <View style={styles.sectionTitleRow}><Text style={styles.sectionTitle}>Upcoming Events</Text><Text style={styles.seeAll}>See All</Text></View>
        <View style={styles.cardsRow}>
          <EventCard title="International Jazz Day" color="#FFE0BD" emoji="🎷" />
          <EventCard title="International Jazz Day" color="#F8E9CB" emoji="🎶" />
        </View>
      </View>
    </View>
  );
}

function CalendarScreen() {
  const days = ['19','20','21','22','23','24','25','26','27','28','29','30','31','01','02','03','04','05','06','07','08','09','10','11','12','13','14','15','16','17','18','19','20','21','22','23','24','25','26','27','28','29','30','31','01','02','03','04','05','06','07'];
  const selected = new Set(['20','26','27','29','31','02','09','10','20','25','27','30']);
  return (
    <ScrollView style={styles.onboardingScroll} contentContainerStyle={styles.onboardingScrollContent} showsVerticalScrollIndicator={false}>
    <View style={styles.calendarPhone}>
      <View style={styles.calendarTop}><ChevronLeft size={18} color="#111827"/><Text style={styles.calendarTitle}>Calendar</Text><View style={styles.calendarDots}><Text>•••</Text></View></View>
      <View style={styles.monthRow}><ChevronLeft size={16} color="#111827"/><Text style={styles.monthText}>March 2021</Text><ChevronRight size={16} color="#111827"/></View>
      <View style={styles.weekHeader}>{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <Text key={d} style={styles.weekText}>{d}</Text>)}</View>
      <View style={styles.calendarGrid}>{days.slice(0,35).map((d,i) => {
        const outside = i<1 || i>33;
        let dotColor = null;
        if (d==='19') dotColor='#5F6FFF'; if(d==='21'||d==='20') dotColor='#FA7B68'; if(d==='28'||d==='27'||d==='29'||d==='30'||d==='31'||d==='02'||d==='09'||d==='10'||d==='20'||d==='25') dotColor='#7E89FF';
        if (d==='13'||d==='26') dotColor='#FF9A90';
        return <View key={i} style={[styles.dayCell, dotColor && {borderRadius:10, backgroundColor:dotColor+'22'}]}><Text style={[styles.dayText,outside&&{color:'#BEC4CE'}, dotColor&&{color:'#29324A'}]}>{d}</Text></View>
      })}</View>
      <View style={styles.scheduleCard}><View style={styles.scheduleIcon}><Text>🥗</Text></View><View><Text style={styles.scheduleLabel}>SUN, 15TH MARCH 2021</Text><Text style={styles.scheduleTitle}>Gita Festival</Text><Text style={styles.scheduleSub}>Gel-kinimkota Koju-dfi</Text></View></View>
      <View style={[styles.scheduleCard,styles.schedulePurple]}><View style={styles.scheduleIcon}><Text>🎙️</Text></View><View><Text style={styles.scheduleTitle}>Woman Empowerman</Text><Text style={styles.scheduleSub}>Wannabin Edokanata</Text></View></View>
    </View>
    </ScrollView>
  );
}

function AuthLogo() {
  return (
    <View style={styles.authLogoRow}>
      <View style={styles.authLogoMark}><View style={styles.authLogoCut} /></View>
      <Text style={styles.authBrand}>EventHub</Text>
    </View>
  );
}

function LoginScreen({ onSignUp, onForgot, onSignIn, onSocial, error, busy }) {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [showPassword,setShowPassword]=useState(false);
  const [remember,setRemember]=useState(true);
  return (
    <KeyboardAvoidingView style={[styles.authScreen, refreshStyles.authSurface]} behavior={Platform.OS==='ios'?'padding':'height'}>
      <ScrollView style={styles.authScroll} contentContainerStyle={styles.authScrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <AuthLogo />
      <Text style={styles.authTitle}>Sign in</Text>
      <View style={[styles.authField, refreshStyles.inputCard]}><Mail size={18} color="#98A2B3" /><TextInput value={email} onChangeText={setEmail} placeholder="abc@gmail.com" placeholderTextColor="#A6AAB3" keyboardType="email-address" autoCapitalize="none" style={styles.authInput}/></View>
      <View style={[styles.authField, refreshStyles.inputCard]}><Lock size={18} color="#98A2B3" /><TextInput value={password} onChangeText={setPassword} placeholder="Your password" placeholderTextColor="#A6AAB3" secureTextEntry={!showPassword} style={styles.authInput}/><Pressable onPress={()=>setShowPassword(value=>!value)}><Eye size={18} color="#98A2B3" /></Pressable></View>
      <View style={styles.authOptions}><Pressable onPress={()=>setRemember(value=>!value)} style={styles.rememberRow}><View style={[styles.checkbox,remember&&styles.checkboxActive]}>{remember&&<Text style={styles.checkText}>✓</Text>}</View><Text style={styles.optionText}>Remember Me</Text></Pressable><Text style={styles.optionText} onPress={onForgot}>Forgot Password?</Text></View>
      {error ? <Text style={styles.authError}>{error}</Text> : null}
      <Pressable disabled={busy} style={[styles.authButton,busy&&styles.authButtonDisabled]} onPress={()=>onSignIn({email,password,remember})}><Text style={styles.authButtonText}>{busy?'PLEASE WAIT':'SIGN IN'}</Text><View style={styles.authArrow}><ArrowRight size={15} color="#5963F4" /></View></Pressable>
      <Text style={styles.orText}>OR</Text>
      <Pressable onPress={()=>onSocial('Google')} style={styles.socialButton}><Text style={styles.googleIcon}>G</Text><Text style={styles.socialText}>Login with Google</Text></Pressable>
      <Pressable onPress={()=>onSocial('Facebook')} style={styles.socialButton}><Text style={styles.facebookIcon}>f</Text><Text style={styles.socialText}>Login with Facebook</Text></Pressable>
      <Text style={styles.authFooter}>Don't have an account? <Text style={styles.signLink} onPress={onSignUp}>Sign up</Text></Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SignUpScreen({ onSignIn, onRegister, onSocial, error, busy }) {
  const [fullName,setFullName]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [confirmPassword,setConfirmPassword]=useState('');
  return (
    <KeyboardAvoidingView style={[styles.authScreen, refreshStyles.authSurface]} behavior={Platform.OS==='ios'?'padding':'height'}>
      <ScrollView style={styles.authScroll} contentContainerStyle={styles.authScrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={styles.signTop}><ChevronLeft size={20} color="#1F2937" /><Text style={styles.signTopTitle}>Sign up</Text></View>
      <View style={[styles.authField, styles.signupField, refreshStyles.inputCard]}><User size={18} color="#98A2B3" /><TextInput value={fullName} onChangeText={setFullName} placeholder="Full name" placeholderTextColor="#A6AAB3" style={styles.authInput}/></View>
      <View style={[styles.authField, refreshStyles.inputCard]}><Mail size={18} color="#98A2B3" /><TextInput value={email} onChangeText={setEmail} placeholder="abc@gmail.com" placeholderTextColor="#A6AAB3" keyboardType="email-address" autoCapitalize="none" style={styles.authInput}/></View>
      <View style={[styles.authField, refreshStyles.inputCard]}><Lock size={18} color="#98A2B3" /><TextInput value={password} onChangeText={setPassword} placeholder="Your password" placeholderTextColor="#A6AAB3" secureTextEntry style={styles.authInput}/><Eye size={18} color="#98A2B3" /></View>
      <View style={[styles.authField, refreshStyles.inputCard]}><Lock size={18} color="#98A2B3" /><TextInput value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Confirm password" placeholderTextColor="#A6AAB3" secureTextEntry style={styles.authInput}/><Eye size={18} color="#98A2B3" /></View>
      {error ? <Text style={styles.authError}>{error}</Text> : null}
      <Pressable disabled={busy} style={[styles.authButton,busy&&styles.authButtonDisabled]} onPress={()=>onRegister({fullName,email,password,confirmPassword})}><Text style={styles.authButtonText}>{busy?'PLEASE WAIT':'SIGN UP'}</Text><View style={styles.authArrow}><ArrowRight size={15} color="#5963F4" /></View></Pressable>
      <Text style={styles.orText}>OR</Text>
      <Pressable onPress={()=>onSocial('Google')} style={styles.socialButton}><Text style={styles.googleIcon}>G</Text><Text style={styles.socialText}>Login with Google</Text></Pressable>
      <Pressable onPress={()=>onSocial('Facebook')} style={styles.socialButton}><Text style={styles.facebookIcon}>f</Text><Text style={styles.socialText}>Login with Facebook</Text></Pressable>
      <Text style={styles.authFooter}>Already have an account? <Text style={styles.signLink} onPress={onSignIn}>Sign in</Text></Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function VerificationScreen({ onBack, onContinue }) {
  const [code, setCode] = useState(['4', '4', '', '']);
  const [seconds, setSeconds] = useState(20);
  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds(value => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  const updateCode = (index, value) => setCode(values => values.map((item, i) => i === index ? value.slice(-1) : item));
  return (
    <View style={[styles.verifyScreen, refreshStyles.authSurface]}>
      <View style={styles.signTop}><Pressable onPress={onBack}><ChevronLeft size={20} color="#1F2937" /></Pressable></View>
      <Text style={styles.verifyTitle}>Verification</Text>
      <Text style={styles.verifySub}>We've send your the verification</Text>
      <Text style={styles.verifySub}>code on +1 2830 032 7431</Text>
      <View style={styles.codeRow}>{code.map((digit,index)=><TextInput key={index} value={digit} onChangeText={value=>updateCode(index,value)} keyboardType="number-pad" maxLength={1} selectTextOnFocus style={[styles.codeInput,digit&&styles.codeInputFilled]} />)}</View>
      <Pressable style={styles.authButton} onPress={onContinue}><Text style={styles.authButtonText}>CONTINUE</Text><View style={styles.authArrow}><ArrowRight size={15} color="#5963F4" /></View></Pressable>
      <Text style={styles.resendText}>Re-send code in <Text style={styles.resendTime}>{seconds ? `0:${String(seconds).padStart(2,'0')}` : 'again'}</Text></Text>
    </View>
  );
}

function ResetPasswordScreen({ onBack }) {
  const [email, setEmail] = useState('abc@email.com');
  return (
    <View style={[styles.verifyScreen, refreshStyles.authSurface]}>
      <View style={styles.signTop}><Pressable onPress={onBack}><ChevronLeft size={20} color="#1F2937" /></Pressable></View>
      <Text style={styles.verifyTitle}>Reset Password</Text>
      <Text style={styles.verifySub}>Please, enter your email address to</Text>
      <Text style={styles.verifySub}>request a password reset</Text>
      <View style={[styles.authField, styles.resetField]}><Mail size={18} color="#98A2B3" /><TextInput value={email} onChangeText={setEmail} style={styles.resetInput} keyboardType="email-address" autoCapitalize="none" /></View>
      <Pressable style={styles.authButton}><Text style={styles.authButtonText}>SEND</Text><View style={styles.authArrow}><ArrowRight size={15} color="#5963F4" /></View></Pressable>
    </View>
  );
}

function DrawerScreen({ onClose, onNavigate, onNotifications, onMessages, onSchedule, onBookmark, onContacts, onSettings, onSignOut, user, profile }) {
  const items = [
    [User,'My Profile'],[Bell,'Notification'],[MessageSquare,'Messages'],[CalendarDays,'Schedule'],
    [Bookmark,'Bookmark'],[Contact,'Contact Us'],[Settings,'Settings'],[CircleHelp,'Help & FAQs'],[LogOut,'Sign Out']
  ];
  const actions = {
    'My Profile': onNavigate,
    Notification: onNotifications,
    Messages: onMessages,
    Schedule: onSchedule,
    Bookmark: onBookmark,
    'Contact Us': onContacts,
    Settings: onSettings,
    'Sign Out': onSignOut,
  };
  return (
    <View style={[styles.drawerScreen, { width: '100%' }, refreshStyles.drawerScreen]}>
      <View style={refreshStyles.drawerBrand}>
        <View style={refreshStyles.drawerBrandMark}><CalendarDays size={17} color="#FFFFFF" /></View>
        <View><Text style={refreshStyles.drawerBrandTitle}>VentiHub</Text><Text style={refreshStyles.drawerBrandSub}>MAKE PLANS THAT MATTER</Text></View>
      </View>
      <View style={[styles.drawerProfile, refreshStyles.drawerProfile]}>
        <AccountAvatar user={user} profile={profile} size={45} style={styles.drawerAvatar}/>
        <View style={refreshStyles.drawerUserInfo}><Text style={[styles.drawerName, refreshStyles.drawerName]}>{user?.fullName || 'Guest'}</Text><Text style={refreshStyles.drawerUserCaption}>Ready for your next event</Text></View>
      </View>
      <ScrollView
        style={[refreshStyles.drawerMenuList, { width: '100%', height: 0 }]}
        contentContainerStyle={refreshStyles.drawerMenuContent}
        showsVerticalScrollIndicator={false}
      >
        {items.map(([Icon,label], index)=>{
          const colors=['#EEE9FF','#FFF0E8','#E8F7F1','#EAF2FF','#FCECF4','#FFF4DF','#EEE9FF','#EDF1F8','#FCEBEC'];
          const iconColors=['#7054D4','#C66D3C','#278B70','#5073B8','#B44F81','#A77727','#7054D4','#677386','#C84F55'];
          return <Pressable key={label} style={[styles.drawerItem, refreshStyles.drawerItem]} onPress={actions[label]} disabled={!actions[label]} accessibilityRole={actions[label] ? 'button' : undefined}>
            <View style={[refreshStyles.drawerIconWrap,{backgroundColor:colors[index]}]}><Icon size={16} color={iconColors[index]} /></View>
            <Text style={styles.drawerItemText}>{label}</Text>
            {actions[label] ? <ChevronRight size={14} color="#B5BAC5" style={refreshStyles.drawerChevron} /> : null}
          </Pressable>;
        })}
      </ScrollView>
      <View style={refreshStyles.drawerFooter}>
        <View style={[styles.drawerUpgrade, refreshStyles.drawerUpgrade]}><Text style={styles.upgradeText}>Upgrade Pro</Text></View>
      </View>
    </View>
  );
}

function CurrentCalendarScreen({ onDetail }) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => getDateKey(new Date()));
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayKey = getDateKey(new Date());
  const monthEvents = HOME_EVENTS.map(event => ({ ...event, date: getEventDate(event.daysAhead) }))
    .filter(event => getDateKey(event.date).slice(0, 7) === `${year}-${String(month + 1).padStart(2, '0')}`);
  const selectedEvents = monthEvents.filter(event => getDateKey(event.date) === selectedDate);
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthTitle = visibleMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const changeMonth = offset => {
    const nextMonth = new Date(year, month + offset, 1);
    setVisibleMonth(nextMonth);
    setSelectedDate(getDateKey(nextMonth));
  };

  return (
    <ScrollView style={styles.tabContent} contentContainerStyle={styles.tabContentInner} showsVerticalScrollIndicator={false}>
      <View style={styles.tabScreenHeader}>
        <Text style={styles.tabScreenTitle}>Calendar</Text>
        <Text style={styles.tabScreenSubtitle}>Your schedule, based on the current date</Text>
      </View>
      <View style={styles.currentCalendar}>
        <View style={styles.currentMonthRow}>
          <Pressable onPress={() => changeMonth(-1)} accessibilityRole="button" accessibilityLabel="Previous month" style={styles.monthArrow}><ChevronLeft size={18} color="#374151" /></Pressable>
          <Text style={styles.currentMonthTitle}>{monthTitle}</Text>
          <Pressable onPress={() => changeMonth(1)} accessibilityRole="button" accessibilityLabel="Next month" style={styles.monthArrow}><ChevronRight size={18} color="#374151" /></Pressable>
        </View>
        <View style={styles.currentWeekRow}>
          {weekdays.map(day => <Text key={day} style={styles.currentWeekday}>{day}</Text>)}
        </View>
        <View style={styles.currentCalendarGrid}>
          {Array.from({ length: firstWeekday }, (_, index) => <View key={`empty-${index}`} style={styles.currentDayCell} />)}
          {Array.from({ length: daysInMonth }, (_, index) => {
            const date = new Date(year, month, index + 1);
            const dateKey = getDateKey(date);
            const hasEvent = monthEvents.some(event => getDateKey(event.date) === dateKey);
            const selected = dateKey === selectedDate;
            return (
              <Pressable key={dateKey} onPress={() => setSelectedDate(dateKey)} style={styles.currentDayCell} accessibilityRole="button" accessibilityLabel={date.toLocaleDateString()}>
                <View style={[styles.currentDayNumber, selected && styles.currentDaySelected, dateKey === todayKey && !selected && styles.currentDayToday]}>
                  <Text style={[styles.currentDayText, selected && styles.currentDayTextSelected]}>{index + 1}</Text>
                </View>
                {hasEvent && <View style={[styles.eventDayDot, selected && styles.eventDayDotSelected]} />}
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={styles.selectedDayHeading}>
        <Text style={styles.tabSectionTitle}>{new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
        <Pressable onPress={() => { const today = new Date(); setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setSelectedDate(todayKey); }}><Text style={styles.todayLink}>Today</Text></Pressable>
      </View>
      {selectedEvents.length ? selectedEvents.map(event => (
        <Pressable key={event.id} onPress={() => onDetail(event)} style={styles.tabEventRow}>
          <View style={[styles.tabEventEmoji, { backgroundColor: event.color }]}><Text style={styles.tabEventEmojiText}>{event.emoji}</Text></View>
          <View style={styles.tabEventInfo}><Text style={styles.tabEventTitle}>{event.title}</Text><Text style={styles.tabEventMeta}>{event.date.toLocaleDateString()} · {event.attendees}</Text></View>
          <ChevronRight size={17} color="#A0A7B4" />
        </Pressable>
      )) : <Text style={styles.emptyTabMessage}>No events scheduled for this day.</Text>}
    </ScrollView>
  );
}

function SavedEventsScreen({ savedEvents, onToggleSaved, onDetail }) {
  return (
    <ScrollView style={styles.tabContent} contentContainerStyle={styles.tabContentInner} showsVerticalScrollIndicator={false}>
      <View style={styles.tabScreenHeader}>
        <Text style={styles.tabScreenTitle}>Saved Events</Text>
        <Text style={styles.tabScreenSubtitle}>Events you want to come back to</Text>
      </View>
      {savedEvents.length ? savedEvents.map(event => {
        const date = getEventDate(event.daysAhead);
        return (
          <View key={event.id} style={styles.savedEventRow}>
            <Pressable onPress={() => onDetail(event)} style={styles.savedEventMain}>
              <View style={[styles.tabEventEmoji, { backgroundColor: event.color }]}><Text style={styles.tabEventEmojiText}>{event.emoji}</Text></View>
              <View style={styles.tabEventInfo}><Text style={styles.tabEventTitle}>{event.title}</Text><Text style={styles.tabEventMeta}>{date.toLocaleDateString()} · {event.attendees}</Text></View>
            </Pressable>
            <Pressable onPress={() => onToggleSaved(event.id)} accessibilityRole="button" accessibilityLabel={`Remove ${event.title} from saved events`} style={styles.savedEventButton}>
              <Bookmark size={19} color="#6071F4" fill="#6071F4" />
            </Pressable>
          </View>
        );
      }) : <View style={styles.emptySavedCard}><Bookmark size={30} color="#9AA2AF" /><Text style={styles.emptySavedTitle}>No saved events yet</Text><Text style={styles.emptyTabMessage}>Tap the bookmark on an event to save it here.</Text></View>}
    </ScrollView>
  );
}

function NearbyEventsSection({ locationAddress, onSetLocation, onDetail, savedEventIds, onToggleSaved }) {
  if (!locationAddress) {
    return (
      <Pressable onPress={onSetLocation} style={styles.nearbyLocationPrompt} accessibilityRole="button">
        <MapPin size={18} color="#6071F4" />
        <View style={styles.nearbyPromptText}>
          <Text style={styles.nearbyPromptTitle}>Đặt vị trí để xem sự kiện gần bạn</Text>
          <Text style={styles.nearbyPromptSub}>Sự kiện sẽ được hiển thị quanh địa chỉ bạn chọn.</Text>
        </View>
        <ChevronRight size={17} color="#8B93A1" />
      </Pressable>
    );
  }

  const nearbyEvents = HOME_EVENTS.filter(event => event.distanceKm <= 20).sort((a, b) => a.distanceKm - b.distanceKm);
  const fartherEvents = HOME_EVENTS.filter(event => event.distanceKm > 20).sort((a, b) => a.distanceKm - b.distanceKm);
  const renderEventCard = event => {
    const date = getEventDate(event.daysAhead);
    const saved = savedEventIds.includes(event.id);
    return (
      <Pressable key={event.id} onPress={() => onDetail(event)} style={styles.nearbyEventCard}>
        <View style={[styles.nearbyEventImage, { backgroundColor: event.color }]}>
          <Text style={styles.nearbyEventEmoji}>{event.emoji}</Text>
          <View style={styles.nearbyEventDistance}><MapPin size={9} color="#6071F4" /><Text style={styles.nearbyEventDistanceText}>{event.distanceKm} km</Text></View>
          <Pressable onPress={pressEvent => { pressEvent.stopPropagation(); onToggleSaved(event.id); }} accessibilityRole="button" accessibilityLabel={`${saved ? 'Remove' : 'Save'} ${event.title}`} style={styles.bookmarkButton}>
            <Bookmark size={14} color={saved ? '#6071F4' : '#7B8494'} fill={saved ? '#6071F4' : 'transparent'} />
          </Pressable>
        </View>
        <Text numberOfLines={1} style={styles.nearbyEventTitle}>{event.title}</Text>
        <Text numberOfLines={1} style={styles.nearbyEventMeta}>{event.category} · {event.venue}</Text>
        <Text style={styles.nearbyEventDate}>{date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {event.attendees}</Text>
      </Pressable>
    );
  };
  return (
    <View style={styles.nearbyEventsWrap}>
      <Text style={styles.nearbyAddressLabel}>Quanh {locationAddress} · sự kiện mẫu</Text>
      <Text style={styles.nearbyGroupTitle}>Trong bán kính 20 km</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.nearbyCardsScroll}>{nearbyEvents.map(renderEventCard)}</ScrollView>
      {fartherEvents.length ? <>
        <Text style={[styles.nearbyGroupTitle, styles.fartherGroupTitle]}>Xa hơn</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.nearbyCardsScroll}>{fartherEvents.map(renderEventCard)}</ScrollView>
      </> : null}
      <Text style={styles.nearbyDisclaimer}>Khoảng cách chỉ là dữ liệu mẫu, chưa được tính theo địa chỉ đã chọn.</Text>
    </View>
  );
}

const refreshStyles = StyleSheet.create({
  app: { backgroundColor: '#ECE9FA' },
  canvas: { backgroundColor: '#FCFAFF' },
  screenSurface: { backgroundColor: '#FBF9FF' },
  authSurface: { backgroundColor: '#FAF8FF' },
  inputCard: {
    backgroundColor: '#fff',
    borderColor: '#E8E3F8',
    borderRadius: 14,
    shadowColor: '#6953C8',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  header: {
    backgroundColor: '#654FE2',
    overflow: 'hidden',
    shadowColor: '#4E3DB7',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7,
  },
  headerOrb: {
    position: 'absolute',
    width: 148,
    height: 148,
    right: -48,
    top: -91,
    borderRadius: 74,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  headerOrbSmall: {
    position: 'absolute',
    width: 74,
    height: 74,
    right: 88,
    bottom: -48,
    borderRadius: 37,
    backgroundColor: 'rgba(255,255,255,0.09)',
  },
  onboardingPanel: {
    backgroundColor: '#6750E8',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  onboardingOrb: {
    position: 'absolute',
    width: 180,
    height: 180,
    right: -72,
    top: -114,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  onboardingOrbSmall: {
    position: 'absolute',
    width: 98,
    height: 98,
    left: -48,
    bottom: -55,
    borderRadius: 49,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  locationEyebrow: { fontSize: 8, fontWeight: '800', letterSpacing: 1.1, color: 'rgba(255,255,255,0.78)' },
  mainCategoryPill: { minWidth: 68, height: 30, paddingHorizontal: 12, borderRadius: 15, justifyContent: 'center' },
  mainPillText: { fontSize: 9, fontWeight: '800' },
  sectionHeading: { minHeight: 52, height: 52, paddingTop: 6, alignItems: 'center' },
  mainCards: { height: 220 },
  mainSearchTextWrap: { flex: 1, height: '100%', justifyContent: 'center' },
  mainSearchText: { fontSize: 13, lineHeight: 18, color: '#667085', fontWeight: '400' },
  sectionEyebrow: { fontSize: 7, fontWeight: '800', letterSpacing: 1.1, color: '#8D83B5', marginBottom: 3 },
  seeAllButton: { minHeight: 32, paddingHorizontal: 7, flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAll: { fontSize: 9, fontWeight: '800', color: '#7054D4' },
  eventCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EEEAF7',
    shadowColor: '#4A3F72',
    shadowOpacity: 0.09,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  mainEventCard: {
    width: 164,
    height: 204,
    marginRight: 12,
    padding: 8,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  mainEventImage: { height: 108, borderRadius: 12, overflow: 'hidden' },
  eventArtHalo: {
    position: 'absolute',
    width: 94,
    height: 94,
    borderRadius: 47,
    right: -25,
    top: -34,
    backgroundColor: 'rgba(255,255,255,0.32)',
  },
  mainEventEmoji: { fontSize: 43 },
  dateBadge: { left: 7, top: 7, width: 31, height: 35, borderRadius: 9, backgroundColor: '#FFFFFF' },
  dateNum: { fontSize: 11, fontWeight: '900', color: '#6048D9' },
  dateMonth: { fontSize: 6, fontWeight: '800', color: '#8274C3' },
  eventTypePill: { position: 'absolute', left: 7, bottom: 7, paddingHorizontal: 8, height: 19, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  eventTypeText: { fontSize: 7, fontWeight: '800' },
  mainEventTitle: { minHeight: 29, marginTop: 8, fontSize: 10, lineHeight: 14, fontWeight: '800', color: '#252A34' },
  mainEventVenue: { minHeight: 13, marginTop: 2, fontSize: 8, lineHeight: 11, color: '#737B8C' },
  mainEventMeta: { marginTop: 5, fontSize: 7, lineHeight: 10, fontWeight: '700', color: '#7054D4' },
  inviteCard: {
    minHeight: 76,
    marginTop: 10,
    marginBottom: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#F0EDFF',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    overflow: 'hidden',
  },
  inviteOrb: { position: 'absolute', right: -22, top: -35, width: 94, height: 94, borderRadius: 47, backgroundColor: 'rgba(255,255,255,0.42)' },
  inviteTicket: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  inviteTicketText: { fontSize: 18 },
  inviteCopy: { flex: 1, paddingRight: 6 },
  inviteTitle: { fontSize: 10, lineHeight: 14, fontWeight: '800', color: '#36304F' },
  inviteSub: { marginTop: 3, fontSize: 8, lineHeight: 11, color: '#776C9A' },
  inviteButton: { position: 'relative', right: undefined, bottom: undefined, width: 58, height: 29, borderRadius: 15, backgroundColor: '#7054D4' },
  drawerScreen: { flex: 1, backgroundColor: '#FBF9FF', paddingHorizontal: 18, paddingTop: 34 },
  drawerBrand: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 22 },
  drawerBrandMark: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#7054D4' },
  drawerBrandTitle: { fontSize: 16, fontWeight: '900', color: '#302A43' },
  drawerBrandSub: { marginTop: 2, fontSize: 7, fontWeight: '800', letterSpacing: 0.8, color: '#8E87A7' },
  drawerProfile: { minHeight: 67, marginBottom: 14, padding: 10, borderRadius: 14, backgroundColor: '#F0EDFF', flexDirection: 'row', alignItems: 'center' },
  drawerUserInfo: { flex: 1, marginLeft: 8, justifyContent: 'center' },
  drawerName: { marginTop: 0, marginLeft: 0, fontSize: 13, lineHeight: 17, fontWeight: '800', letterSpacing: -0.35, color: '#302A43' },
  drawerUserCaption: { marginTop: 2, fontSize: 8, lineHeight: 11, color: '#827A9B' },
  drawerItem: { minHeight: 48, height: 48, paddingHorizontal: 7, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  drawerMenuList: { flex: 1 },
  drawerMenuContent: { flexGrow: 1, paddingBottom: 8 },
  drawerFooter: { flexShrink: 0, paddingTop: 10, paddingBottom: 14, borderTopWidth: 1, borderTopColor: '#F0EDF7' },
  drawerUpgrade: { position: 'relative', bottom: 0, left: 0, width: 152, height: 42, marginLeft: 2, borderRadius: 21, backgroundColor: '#DFFFF5', alignItems: 'center', justifyContent: 'center' },
  drawerChevron: { marginLeft: 'auto' },
  drawerIconWrap: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  detailHero: { backgroundColor: '#674DDF', overflow: 'hidden' },
  detailOrb: {
    position: 'absolute',
    width: 190,
    height: 190,
    top: -75,
    right: -32,
    borderRadius: 95,
    backgroundColor: 'rgba(255,139,174,0.27)',
  },
  detailOrbSmall: {
    position: 'absolute',
    width: 96,
    height: 96,
    top: 76,
    left: -35,
    borderRadius: 48,
    backgroundColor: 'rgba(98,219,211,0.2)',
  },
  detailSheet: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    shadowColor: '#40326B',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: -6 },
    elevation: 8,
  },
  navBar: {
    backgroundColor: '#fff',
    borderTopColor: '#ECE8F7',
    shadowColor: '#3B3159',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
  followActive: { backgroundColor: '#F1EEFF', borderColor: '#D9D0FF' },
  followTextActive: { color: '#6048D9' },
  profileFollowActive: { backgroundColor: '#F1EEFF', borderColor: '#D9D0FF', borderWidth: 1 },
  profileFollowTextActive: { color: '#6048D9' },
});

function MainHomeScreen({ onMenu, onDetail, onNotifications, onOpenSearch, onOpenNearbyMap, onOpenLocationPicker, onShowAllEvents, onInviteFriends, onToggleFollow, followedUserIds, locationAddress, activeTab, onNavigate, user, profile, onSaveProfile, savedEventIds, onToggleSaved, savedEvents }) {
  const tabTransition = useRef(new Animated.Value(1)).current;
  const previousTab = useRef(activeTab);
  useLayoutEffect(() => {
    if (activeTab === previousTab.current) {
      tabTransition.setValue(0);
      return undefined;
    }
    const tabOrder = ['explore', 'calendar', 'saved', 'profile'];
    const movingForward = tabOrder.indexOf(activeTab) >= tabOrder.indexOf(previousTab.current);
    previousTab.current = activeTab;
    tabTransition.setValue(movingForward ? 46 : -46);
    const animation = Animated.timing(tabTransition, {
      toValue: 0,
      duration: 360,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [activeTab, tabTransition]);

  return (
    <View style={[styles.mainHome, refreshStyles.screenSurface]}>
      <Animated.View style={[styles.screenTransition, {
        transform: [{ translateX: tabTransition }],
      }]}>
      {activeTab === 'explore' && <>
        <View style={[styles.mainHeader, refreshStyles.header]}>
          <View pointerEvents="none" style={refreshStyles.headerOrb} />
          <View pointerEvents="none" style={refreshStyles.headerOrbSmall} />
          <Pressable onPress={onMenu} style={styles.mainMenu}><Menu size={20} color="#fff" /></Pressable>
          <Pressable onPress={onOpenLocationPicker} style={styles.mainLocation} accessibilityRole="button" accessibilityLabel="Set your location">
            <Text style={[styles.locationSmall, refreshStyles.locationEyebrow]}>{locationAddress ? 'YOUR EVENT RADAR' : 'DISCOVER YOUR CITY'}</Text>
            <Text numberOfLines={1} style={styles.locationBig}>{locationAddress || 'Tap to choose an address'}⌄</Text>
          </Pressable>
          <Pressable onPress={onNotifications} style={styles.profileBtn}><View style={styles.profileInner}><Bell size={16} color="#fff" /></View></Pressable>
        </View>
        <Pressable onPress={onOpenSearch} style={styles.mainSearch} accessibilityRole="button" accessibilityLabel="Search">
          <Search size={16} color="#8B93A1" />
          <View style={refreshStyles.mainSearchTextWrap}>
            <Text style={refreshStyles.mainSearchText}>Search...</Text>
          </View>
        </Pressable>
        <View style={styles.mainPills}>
          {Object.keys(MAP_CATEGORIES).map(category => {
            const colors = EVENT_CATEGORY_STYLES[category] || EVENT_CATEGORY_STYLES.Community;
            return <Pressable key={category} onPress={() => onOpenNearbyMap(category)} style={[styles.mainCategoryPill, refreshStyles.mainCategoryPill, { backgroundColor: colors.background }]} accessibilityRole="button" accessibilityLabel={`Find nearby ${category.toLowerCase()} places`}>
              {category === 'Sports' ? <MapPin size={11} color={colors.color} /> : null}
              <Text style={[styles.mainPillText, refreshStyles.mainPillText, { color: colors.color }]}>{category === 'Music' ? '♫ ' : category === 'Food' ? '⌂ ' : category === 'Cafe' ? '☕ ' : ''}{category}</Text>
            </Pressable>;
          })}
        </View>
        <ScrollView style={styles.mainScroll} showsVerticalScrollIndicator={false}>
          <View style={[styles.mainSectionRow, refreshStyles.sectionHeading]}>
            <View><Text style={refreshStyles.sectionEyebrow}>HANDPICKED FOR YOU</Text><Text style={styles.mainSectionTitle}>Upcoming events</Text></View>
            <Pressable onPress={onShowAllEvents} accessibilityRole="button" style={refreshStyles.seeAllButton}><Text style={[styles.seeAll, refreshStyles.seeAll]}>See all</Text><ChevronRight size={12} color="#7054D4" /></Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.mainCards, refreshStyles.mainCards]}>
            {HOME_EVENTS.map(event => {
              const date = getEventDate(event.daysAhead);
              const saved = savedEventIds.includes(event.id);
              const categoryColors = EVENT_CATEGORY_STYLES[event.category] || EVENT_CATEGORY_STYLES.Community;
              return (
                <Pressable key={event.id} onPress={() => onDetail(event)} style={[styles.mainEventCard, refreshStyles.eventCard, refreshStyles.mainEventCard]}>
                  <View style={[styles.mainEventImage, refreshStyles.mainEventImage, { backgroundColor: event.color }]}>
                    <View pointerEvents="none" style={refreshStyles.eventArtHalo} />
                    <Text style={[styles.mainEventEmoji, refreshStyles.mainEventEmoji]}>{event.emoji}</Text>
                    <View style={[styles.dateBadge, refreshStyles.dateBadge]}><Text style={[styles.dateNum, refreshStyles.dateNum]}>{date.getDate()}</Text><Text style={[styles.dateMonth, refreshStyles.dateMonth]}>{date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase()}</Text></View>
                    <Pressable onPress={pressEvent => { pressEvent.stopPropagation(); onToggleSaved(event.id); }} accessibilityRole="button" accessibilityLabel={`${saved ? 'Remove' : 'Save'} ${event.title}`} style={styles.bookmarkButton}>
                      <Bookmark size={15} color={saved ? '#6071F4' : '#7B8494'} fill={saved ? '#6071F4' : 'transparent'} />
                    </Pressable>
                    <View style={[refreshStyles.eventTypePill, { backgroundColor: 'rgba(255,255,255,0.9)' }]}><Text style={[refreshStyles.eventTypeText, { color: categoryColors.color }]}>{event.category}</Text></View>
                  </View>
                  <Text numberOfLines={2} style={[styles.mainEventTitle, refreshStyles.mainEventTitle]}>{event.title}</Text>
                  <Text numberOfLines={1} style={refreshStyles.mainEventVenue}>{event.venue}</Text>
                  <Text style={[styles.mainEventMeta, refreshStyles.mainEventMeta]}>👥  {event.attendees}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={[styles.inviteCard, refreshStyles.inviteCard]}>
            <View pointerEvents="none" style={refreshStyles.inviteOrb} />
            <View style={refreshStyles.inviteTicket}><Text style={refreshStyles.inviteTicketText}>🎟️</Text></View>
            <View style={refreshStyles.inviteCopy}><Text style={[styles.inviteTitle, refreshStyles.inviteTitle]}>Good times are better together</Text><Text style={[styles.inviteSub, refreshStyles.inviteSub]}>Invite friends to your next event</Text></View>
            <Pressable onPress={onInviteFriends} style={[styles.inviteButton, refreshStyles.inviteButton]} accessibilityRole="button"><Text style={styles.inviteButtonText}>INVITE</Text></Pressable>
          </View>
          <View style={[styles.mainSectionRow, refreshStyles.sectionHeading]}>
            <View><Text style={refreshStyles.sectionEyebrow}>FIND YOUR CROWD</Text><Text style={styles.mainSectionTitle}>Nearby events</Text></View>
            <Pressable onPress={onShowAllEvents} accessibilityRole="button" style={refreshStyles.seeAllButton}><Text style={[styles.seeAll, refreshStyles.seeAll]}>See all</Text><ChevronRight size={12} color="#7054D4" /></Pressable>
          </View>
          <NearbyEventsSection locationAddress={locationAddress} onSetLocation={onOpenLocationPicker} onDetail={onDetail} savedEventIds={savedEventIds} onToggleSaved={onToggleSaved} />
        </ScrollView>
      </>}
      {activeTab === 'calendar' && <CurrentCalendarScreen onDetail={onDetail} />}
      {activeTab === 'saved' && <SavedEventsScreen savedEvents={savedEvents} onToggleSaved={onToggleSaved} onDetail={onDetail} />}
      {activeTab === 'profile' && <ProfileScreen key={user?.id || 'guest'} own user={user} profile={profile} onSaveProfile={onSaveProfile} onBack={() => onNavigate('explore')} onToggleFollow={onToggleFollow} followedUserIds={followedUserIds} />}
      </Animated.View>
      <View style={[styles.mainBottomNav, refreshStyles.navBar]}>
        {[
          ['explore', MapPinned, 'Explore'],
          ['calendar', CalendarDays, 'Calendar'],
          ['saved', Bookmark, 'Saved'],
          ['profile', User, 'Profile'],
        ].map(([tab, Icon, label]) => {
          const selected = activeTab === tab;
          return <Pressable key={tab} onPress={() => onNavigate(tab)} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} style={styles.navItem}>
            <Icon size={18} color={selected ? '#6071F4' : '#9AA2AF'} fill={tab === 'saved' && selected ? '#6071F4' : 'transparent'} />
            <Text style={[styles.navText, selected && styles.navTextActive]}>{label}</Text>
          </Pressable>;
        })}
      </View>
    </View>
  );
}

function EventDetailScreen({ event, onBack, onInvite, onShare, onBuyTicket, followed, onToggleFollow }) {
  const [followBusy, setFollowBusy] = useState(false);
  const [followError, setFollowError] = useState('');
  const eventDate = getEventDate(event.daysAhead);
  const toggleFollow = async () => {
    if (followBusy) return;
    setFollowBusy(true);
    setFollowError('');
    try {
      await onToggleFollow('ashraf-sayem');
    } catch (error) {
      console.error('Could not update follow status:', error);
      setFollowError('Could not update follow status. Please try again.');
    } finally {
      setFollowBusy(false);
    }
  };
  return (
    <View style={[styles.detailScreen, refreshStyles.screenSurface]}>
      <View style={[styles.detailHero, refreshStyles.detailHero]}>
        <View pointerEvents="none" style={refreshStyles.detailOrb} />
        <View pointerEvents="none" style={refreshStyles.detailOrbSmall} />
        <View style={styles.detailTop}><Pressable onPress={onBack}><ChevronLeft size={20} color="#fff" /></Pressable><Text style={styles.detailTopTitle}>Event Details</Text><Bookmark size={18} color="#fff" /></View>
      </View>
      <View style={[styles.detailSheet, refreshStyles.detailSheet]}>
        <View style={styles.detailActions}><Pressable onPress={onShare} style={styles.detailFaces}><Text>👩🏻‍🎨 👨🏽‍🎤 👩🏼‍🎨</Text></Pressable><Text style={styles.detailGoing}>{event.attendees}</Text><Pressable onPress={onInvite} style={styles.inviteSmall}><Text style={styles.inviteSmallText}>Invite</Text></Pressable></View>
        <Text style={styles.detailTitle}>{event.title}</Text>
        <View style={styles.detailInfoRow}><View style={styles.detailIcon}><CalendarDays size={16} color="#6071F4" /></View><View><Text style={styles.detailInfoBold}>{eventDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</Text><Text style={styles.detailInfoSub}>6:00 PM - 10:00 PM · {event.category}</Text></View></View>
        <View style={styles.detailInfoRow}><View style={[styles.detailIcon,{backgroundColor:'#FFF0EF'}]}><MapPinned size={16} color="#F87979" /></View><View><Text style={styles.detailInfoBold}>{event.venue}</Text><Text style={styles.detailInfoSub}>Event location</Text></View></View>
        <View style={styles.organizerRow}><View style={styles.organizerAvatar}><Text>👨🏻</Text></View><View style={styles.organizerInfo}><Text style={styles.detailInfoBold}>Ashraf Sayem</Text><Text style={styles.detailInfoSub}>Organizer</Text></View><Pressable disabled={followBusy} onPress={toggleFollow} style={[styles.followButton, followed && refreshStyles.followActive]} accessibilityRole="button" accessibilityState={{ selected: followed }}><Text style={[styles.followText, followed && refreshStyles.followTextActive]}>{followBusy ? '...' : followed ? 'Following' : 'Follow'}</Text></Pressable></View>
        {followError ? <Text style={styles.authError}>{followError}</Text> : null}
        <Text style={styles.aboutTitle}>About Event</Text>
        <Text style={styles.aboutText}>{event.description || `Join the community for ${event.title} at ${event.venue}. Save the date and invite your friends to enjoy the event together.`}</Text>
        <Pressable onPress={onBuyTicket} style={styles.buyButton} accessibilityRole="button"><Text style={styles.buyText}>BUY TICKET  $120</Text><View style={styles.buyArrow}><ArrowRight size={15} color="#6071F4" /></View></Pressable>
      </View>
    </View>
  );
}

function PaymentQrScreen({ event, onBack }) {
  const reference = `EH-DEMO-${event.id.toUpperCase()}`;
  const qrValue = JSON.stringify({
    type: 'EVENTHUB_DEMO_PAYMENT',
    eventId: event.id,
    amount: 120,
    currency: 'USD',
    reference,
    realPayment: false,
  });
  return (
    <View style={[paymentQrStyles.screen, refreshStyles.screenSurface]}>
      <View style={paymentQrStyles.header}>
        <Pressable onPress={onBack} style={paymentQrStyles.backButton} accessibilityRole="button" accessibilityLabel="Back to event">
          <ChevronLeft size={20} color="#252A34" />
        </Pressable>
        <Text style={paymentQrStyles.headerTitle}>Ticket payment</Text>
        <View style={paymentQrStyles.headerSpacer} />
      </View>
      <ScrollView contentContainerStyle={paymentQrStyles.content} showsVerticalScrollIndicator={false}>
        <View style={paymentQrStyles.card}>
          <View style={paymentQrStyles.demoBadge}><Text style={paymentQrStyles.demoBadgeText}>DEMO ONLY</Text></View>
          <Text style={paymentQrStyles.title}>Scan this QR code</Text>
          <Text style={paymentQrStyles.subtitle}>Scan to view sample ticket payment details.</Text>
          <View style={paymentQrStyles.qrFrame} accessibilityLabel="Demo payment QR code; not a real payment">
            <QRCode value={qrValue} size={210} color="#20242E" backgroundColor="#FFFFFF" />
          </View>
          <Text style={paymentQrStyles.eventTitle}>{event.title}</Text>
          <View style={paymentQrStyles.priceRow}>
            <Text style={paymentQrStyles.priceLabel}>Ticket price</Text>
            <Text style={paymentQrStyles.priceValue}>$120 USD</Text>
          </View>
          <Text style={paymentQrStyles.reference}>Reference · {reference}</Text>
        </View>
        <View style={paymentQrStyles.notice}>
          <Text style={paymentQrStyles.noticeTitle}>No real payment is made</Text>
          <Text style={paymentQrStyles.noticeText}>This demo QR is not connected to a bank or payment provider. Scanning it will not transfer money or confirm a ticket purchase.</Text>
        </View>
        <Pressable onPress={onBack} style={paymentQrStyles.backToEvent} accessibilityRole="button">
          <Text style={paymentQrStyles.backToEventText}>Back to event</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const paymentQrStyles = StyleSheet.create({
  screen: { flex: 1 },
  header: { minHeight: 66, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#EEEAF7' },
  backButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F1EEFF', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#252A34' },
  headerSpacer: { width: 38 },
  content: { padding: 18, paddingBottom: 28 },
  card: { alignItems: 'center', paddingHorizontal: 18, paddingVertical: 22, borderRadius: 22, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#ECE7F8', shadowColor: '#4A3F72', shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  demoBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: '#FFF1D6' },
  demoBadgeText: { color: '#9A5A00', fontSize: 10, fontWeight: '900', letterSpacing: 0.7 },
  title: { marginTop: 16, fontSize: 21, fontWeight: '900', color: '#252A34', textAlign: 'center' },
  subtitle: { marginTop: 6, fontSize: 11, lineHeight: 16, color: '#737B8C', textAlign: 'center' },
  qrFrame: { marginTop: 18, padding: 12, borderRadius: 18, borderWidth: 1, borderColor: '#EEEAF7', backgroundColor: '#FFFFFF' },
  eventTitle: { marginTop: 17, fontSize: 13, fontWeight: '800', color: '#252A34', textAlign: 'center' },
  priceRow: { width: '100%', marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#F0EDF7', flexDirection: 'row', justifyContent: 'space-between' },
  priceLabel: { fontSize: 11, color: '#737B8C' },
  priceValue: { fontSize: 12, fontWeight: '900', color: '#6048D9' },
  reference: { marginTop: 9, fontSize: 9, color: '#9097A5' },
  notice: { marginTop: 14, padding: 14, borderRadius: 14, backgroundColor: '#FFF7E8', borderWidth: 1, borderColor: '#F7E5BC' },
  noticeTitle: { fontSize: 11, fontWeight: '800', color: '#80500B' },
  noticeText: { marginTop: 5, fontSize: 10, lineHeight: 15, color: '#80500B' },
  backToEvent: { minHeight: 46, marginTop: 14, borderRadius: 14, backgroundColor: '#654FE2', alignItems: 'center', justifyContent: 'center' },
  backToEventText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
});

const mapFallbackStyles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, backgroundColor: '#F4F7FB' },
  icon: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#E9EDFF', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title: { fontSize: 16, fontWeight: '800', color: '#252A34', textAlign: 'center' },
  description: { fontSize: 11, lineHeight: 17, color: '#737B8C', textAlign: 'center', marginTop: 8, maxWidth: 280 },
  button: { minHeight: 44, paddingHorizontal: 18, borderRadius: 10, backgroundColor: '#6071F4', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 18 },
  buttonText: { color: '#fff', fontSize: 11, fontWeight: '800' },
});

const mapIllustrationStyles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden', backgroundColor: '#EAF0E8' },
  water: { position: 'absolute', top: -50, right: -80, width: '58%', height: '120%', borderRadius: 140, backgroundColor: '#A8DDE7', transform: [{ rotate: '18deg' }] },
  park: { position: 'absolute', left: -24, bottom: 88, width: '48%', height: 110, borderRadius: 42, backgroundColor: '#CDE8C7', transform: [{ rotate: '-13deg' }] },
  roadHorizontal: { position: 'absolute', left: -30, right: -30, top: '45%', height: 24, borderTopWidth: 2, borderBottomWidth: 2, borderColor: '#D9DEE0', backgroundColor: '#fff', transform: [{ rotate: '-12deg' }] },
  roadVertical: { position: 'absolute', top: -30, bottom: -30, left: '55%', width: 19, borderLeftWidth: 2, borderRightWidth: 2, borderColor: '#D9DEE0', backgroundColor: '#fff', transform: [{ rotate: '23deg' }] },
  marker: { position: 'absolute', width: 32, height: 32, borderRadius: 16, borderWidth: 3, borderColor: '#fff', backgroundColor: '#F26A62', alignItems: 'center', justifyContent: 'center', elevation: 3 },
  label: { position: 'absolute', right: 20, top: '28%', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, backgroundColor: '#fff', color: '#55616B', fontSize: 8, fontWeight: '700', elevation: 2 },
});

function MapIllustration() {
  const markers = [
    { left: '22%', top: '30%' },
    { left: '42%', top: '40%' },
    { left: '30%', top: '58%' },
    { left: '63%', top: '53%' },
    { left: '51%', top: '72%' },
  ];

  return (
    <View style={mapIllustrationStyles.container} accessibilityLabel="Illustration of a map with nearby places">
      <View style={mapIllustrationStyles.water} />
      <View style={mapIllustrationStyles.park} />
      <View style={mapIllustrationStyles.roadHorizontal} />
      <View style={mapIllustrationStyles.roadVertical} />
      <Text style={mapIllustrationStyles.label}>City Park</Text>
      {markers.map((position, index) => (
        <View key={index} style={[mapIllustrationStyles.marker, position]}>
          <MapPin size={17} color="#fff" />
        </View>
      ))}
    </View>
  );
}

function GoogleMapView({ category, coordinates, locationAddress, addressDraft, settingLocation, onOpenGoogleMaps }) {
  const search = MAP_CATEGORIES[category].search;
  const coordinateCenter = coordinates ? `${coordinates.latitude},${coordinates.longitude}` : null;
  const center = coordinateCenter || addressDraft.trim() || locationAddress || 'me';
  const query = settingLocation ? center : `${search} within 20 km of ${center}`;
  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=12&output=embed`;
  if (Platform.OS === 'web') {
    return createElement('iframe', {
      src: mapUrl,
      title: 'Google Maps',
      style: { width: '100%', height: '100%', border: 0 },
      allowFullScreen: true,
    });
  }
  return (
    <View style={mapFallbackStyles.container}>
      <View style={mapFallbackStyles.icon}><MapPin size={26} color="#6071F4" /></View>
      <Text style={mapFallbackStyles.title}>Continue in Google Maps</Text>
      <Text style={mapFallbackStyles.description}>Open the map in Google Maps for a reliable mobile experience. If the app is not installed, it will open in your browser.</Text>
      {onOpenGoogleMaps ? <Pressable onPress={onOpenGoogleMaps} style={mapFallbackStyles.button} accessibilityRole="button">
        <MapPin size={15} color="#fff" />
        <Text style={mapFallbackStyles.buttonText}>Open Google Maps</Text>
      </Pressable> : null}
    </View>
  );
}

function MapScreen({ onBack, category, onCategoryChange, locationAddress, locationCoordinates, onSaveLocation, onClearLocation, settingLocation }) {
  const [addressDraft, setAddressDraft] = useState(locationAddress || '');
  const [coordinates, setCoordinates] = useState(locationCoordinates);
  const [locationStatus, setLocationStatus] = useState('loading');
  const [saveError, setSaveError] = useState('');
  const [mapActionError, setMapActionError] = useState('');

  useEffect(() => {
    if (settingLocation) {
      setCoordinates(locationCoordinates);
      setLocationStatus(locationCoordinates ? 'ready' : 'idle');
      return undefined;
    }
    if (locationAddress) {
      setCoordinates(locationCoordinates);
      setLocationStatus('ready');
      return undefined;
    }
    let active = true;
    const locate = async () => {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (permission.status !== 'granted') {
          if (active) setLocationStatus('denied');
          return;
        }
        const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (active) {
          setCoordinates(position.coords);
          setLocationStatus('ready');
        }
      } catch (error) {
        console.error('Could not get device location for nearby map:', error);
        if (active) setLocationStatus('error');
      }
    };
    locate();
    return () => { active = false; };
  }, [locationAddress, locationCoordinates, settingLocation]);

  const getSearchQuery = () => {
    const coordinateCenter = coordinates ? `${coordinates.latitude},${coordinates.longitude}` : null;
    const center = coordinateCenter || addressDraft.trim() || locationAddress || 'me';
    return settingLocation ? center : `${MAP_CATEGORIES[category].search} within 20 km of ${center}`;
  };

  const openGoogleMaps = async () => {
    setMapActionError('');
    try {
      await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(getSearchQuery())}`);
    } catch (error) {
      console.error('Could not open Google Maps:', error);
      setMapActionError('Could not open Google Maps. Please try again.');
    }
  };

  const useCurrentLocation = async () => {
    setSaveError('');
    setLocationStatus('locating');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setLocationStatus('denied');
        return;
      }

      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
      const currentCoordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
      };
      setCoordinates(currentCoordinates);

      let currentAddress = `${currentCoordinates.latitude}, ${currentCoordinates.longitude}`;
      try {
        const [place] = await Location.reverseGeocodeAsync({
          latitude: currentCoordinates.latitude,
          longitude: currentCoordinates.longitude,
        });
        if (place) {
          const street = [place.streetNumber, place.street].filter(Boolean).join(' ');
          const readableAddress = [
            place.name && place.name !== street ? place.name : null,
            street,
            place.district,
            place.city,
            place.region,
            place.postalCode,
            place.country,
          ].filter(Boolean).join(', ');
          if (readableAddress) currentAddress = readableAddress;
        }
      } catch (error) {
        console.error('Could not resolve the GPS coordinates to an address:', error);
      }

      setAddressDraft(currentAddress);
      setLocationStatus('location-ready');
    } catch (error) {
      console.error('Could not get a precise device location:', error);
      setLocationStatus('error');
    }
  };

  const saveLocation = () => {
    const nextAddress = addressDraft.trim();
    if (!nextAddress) return;
    setSaveError('');
    Promise.resolve(onSaveLocation(nextAddress, coordinates)).catch(error => {
      console.error('Could not save selected location:', error);
      setSaveError('Could not save this address. Please try again.');
    });
  };

  const clearLocation = () => {
    setSaveError('');
    Promise.resolve(onClearLocation()).then(() => {
      setAddressDraft('');
      setCoordinates(null);
      setLocationStatus('idle');
    }).catch(error => {
      console.error('Could not clear selected location:', error);
      setSaveError('Could not clear this address. Please try again.');
    });
  };

  const locationMessage = locationStatus === 'locating'
    ? 'Đang lấy vị trí GPS chính xác…'
    : locationStatus === 'location-ready'
      ? `Đã lấy GPS${coordinates?.accuracy ? ` (độ chính xác khoảng ±${Math.round(coordinates.accuracy)} m)` : ''}. Nhấn “Dùng địa chỉ này” để lưu.`
      : locationStatus === 'denied'
        ? 'Bạn chưa cấp quyền vị trí. Hãy bật quyền vị trí trong cài đặt điện thoại rồi thử lại.'
        : locationStatus === 'error'
          ? 'Không lấy được vị trí GPS. Hãy bật dịch vụ vị trí rồi thử lại.'
          : locationStatus === 'ready'
            ? 'Dùng GPS hiện tại hoặc nhập địa chỉ bên trên.'
            : 'Nhập địa chỉ hoặc lấy vị trí GPS hiện tại.';

  return (
    <View style={styles.mapFull}>
      <GoogleMapView category={category} coordinates={coordinates} locationAddress={locationAddress} addressDraft={addressDraft} settingLocation={settingLocation} onOpenGoogleMaps={openGoogleMaps} />
      <View style={styles.mapOverlayTop}>
        <Pressable onPress={onBack} style={styles.mapBackButton}><ChevronLeft size={20} color="#252A34" /></Pressable>
        <View style={styles.mapTopSearch}><Search size={13} color="#98A2B3"/><TextInput value={addressDraft} onChangeText={value => {
          setAddressDraft(value);
          setCoordinates(null);
          setLocationStatus('idle');
        }} placeholder="Enter your address or area" placeholderTextColor="#A0A6B1" style={styles.mapAddressInput} returnKeyType="search" onSubmitEditing={openGoogleMaps} /></View>
        <Pressable style={styles.mapLocationBtn} onPress={openGoogleMaps} accessibilityRole="button" accessibilityLabel="Open results in Google Maps"><MapPin size={16} color="#6071F4" /></Pressable>
      </View>
      {!settingLocation ? <View style={styles.mapPillsOverlay}>{Object.keys(MAP_CATEGORIES).map(name => {
        const selected = name === category;
        return <Pressable key={name} onPress={() => onCategoryChange(name)} style={[styles.mapCategoryPill, { backgroundColor: selected ? MAP_CATEGORIES[name].color : '#fff' }]} accessibilityRole="button" accessibilityState={{ selected }}><Text style={[styles.mapPillText, !selected && styles.mapPillTextInactive]}>{MAP_CATEGORIES[name].emoji} {name}</Text></Pressable>;
      })}</View> : null}
      <View style={styles.mapInfoCard}>
        <View style={styles.mapInfoText}>
          <Text style={styles.mapInfoTitle}>{settingLocation ? 'Set your location' : MAP_CATEGORIES[category].search}</Text>
          <Text style={styles.mapInfoSubtitle}>{mapActionError || saveError || (settingLocation ? locationMessage : locationStatus === 'loading' ? 'Getting your location…' : locationStatus === 'ready' ? 'Nearby results · about 20 km' : 'Location unavailable · searching around your area in Google Maps')}</Text>
        </View>
        <View style={styles.mapInfoActions}>
          {settingLocation ? <Pressable onPress={useCurrentLocation} disabled={locationStatus === 'locating'} style={styles.currentLocationButton} accessibilityRole="button"><MapPin size={12} color="#6071F4" /><Text style={styles.currentLocationButtonText}>{locationStatus === 'locating' ? 'Đang lấy GPS…' : 'Vị trí hiện tại'}</Text></Pressable> : null}
          {addressDraft.trim() ? <Pressable onPress={saveLocation} style={styles.openMapsButton} accessibilityRole="button"><Text style={styles.openMapsButtonText}>Dùng địa chỉ này</Text></Pressable> : null}
          {locationAddress ? <Pressable onPress={clearLocation} style={styles.clearLocationButton} accessibilityRole="button"><Text style={styles.clearLocationText}>Clear</Text></Pressable> : null}
        </View>
      </View>
    </View>
  );
}

function SearchScreen({ onBack, onResult }) {
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const results = normalizedQuery
    ? HOME_EVENTS.filter(event => event.title.toLocaleLowerCase().includes(normalizedQuery))
    : [];
  return (
    <View style={[styles.listScreen, refreshStyles.screenSurface]}>
      <View style={styles.listHeader}><Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back"><ChevronLeft size={20} color="#252A34"/></Pressable><Text style={styles.listHeaderTitle}>Search</Text></View>
      <View style={styles.searchBar}>
        <Search size={15} color="#98A2B3"/>
        <TextInput value={query} onChangeText={setQuery} placeholder="Search..." style={styles.searchInput} autoCapitalize="none" autoCorrect={false} returnKeyType="search" onSubmitEditing={() => results[0] && onResult(results[0])} />
        {query ? <Pressable style={styles.searchFilter} onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear search"><Text style={{ color: '#fff', fontSize: 20, lineHeight: 22 }}>×</Text></Pressable> : null}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled">
        {!normalizedQuery ? <Text style={styles.emptyTabMessage}>Type an event name to see suggestions.</Text> : results.length ? results.map(event => {
          const date = getEventDate(event.daysAhead);
          return <Pressable key={event.id} onPress={() => onResult(event)} style={styles.searchResult} accessibilityRole="button" accessibilityLabel={`Open ${event.title}`}>
            <View style={[styles.searchThumb, { backgroundColor: event.color }]}><Text style={{ fontSize: 28 }}>{event.emoji}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.resultDate}>{date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</Text>
              <Text style={styles.resultTitle}>{event.title}</Text>
            </View>
            <ChevronRight size={16} color="#9AA2AF" />
          </Pressable>;
        }) : <Text style={styles.emptyTabMessage}>No matching events. Try another event name.</Text>}
      </ScrollView>
    </View>
  );
}

function NoEventScreen({ onBack, onExplore }) {
  return (
    <View style={styles.noEventScreen}>
      <View style={styles.listHeader}><Pressable onPress={onBack}><ChevronLeft size={20} color="#252A34"/></Pressable></View>
      <View style={styles.noEventCenter}><View style={styles.calendarIllustration}><CalendarDays size={80} color="#6071F4"/><View style={styles.clockBubble}><Text style={{fontSize:24}}>🕐</Text></View></View><Text style={styles.noEventTitle}>No Upcoming Event</Text><Text style={styles.noEventSub}>Lorem ipsum dolor sit amet, consectetur adipiscing elit</Text><Pressable onPress={onExplore} style={styles.exploreButton}><Text style={styles.exploreButtonText}>EXPLORE EVENTS</Text><ArrowRight size={15} color="#fff"/></Pressable></View>
    </View>
  );
}

function EventsScreen({ onBack, onEvent, locationAddress }) {
  return (
    <View style={[styles.eventsScreen, refreshStyles.screenSurface]}>
      <View style={styles.eventsHeader}><Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back to home"><ChevronLeft size={20} color="#252A34"/></Pressable><Text style={styles.eventsTitle}>All Events</Text><View style={{width:36}} /></View>
      <View style={styles.eventsTabs}><View style={styles.activeEventTab}><Text style={styles.activeEventTabText}>UPCOMING · {HOME_EVENTS.length}</Text></View><Text style={styles.eventTabText}>{locationAddress || 'Set your location'}</Text></View>
      <ScrollView style={styles.eventsList} showsVerticalScrollIndicator={false}>
        {HOME_EVENTS.map(event => {
          const date = getEventDate(event.daysAhead);
          return <Pressable key={event.id} onPress={() => onEvent(event)} style={styles.eventListRow}>
            <View style={[styles.eventListThumb,{backgroundColor:`${event.color}88`}]}><Text style={{fontSize:34}}>{event.emoji}</Text></View>
            <View style={{flex:1}}>
              <Text style={styles.eventListDate}>{date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</Text>
              <Text style={styles.eventListTitle}>{event.title}</Text>
              <Text style={styles.eventListPlace}><MapPin size={9} color="#6071F4"/>  {locationAddress || 'Location not set'} · {event.attendees}</Text>
            </View>
            <ChevronRight size={16} color="#9AA2AF" />
          </Pressable>;
        })}
      </ScrollView>
    </View>
  );
}

function FilterScreen({ onClose }) {
  const [category,setCategory]=useState('Music');
  return (
    <View style={styles.filterOverlay}><View style={styles.filterSheet}><View style={styles.filterHandle}/><Text style={styles.filterTitle}>Filter</Text><Text style={styles.filterLabel}>Category</Text><View style={styles.categoryRow}>{['Sports','Music','Art','Food','Food'].map((x,i)=><Pressable key={i} onPress={()=>setCategory(x)} style={[styles.categoryItem,i===1&&styles.categoryActive]}><View style={[styles.categoryCircle,i===1&&styles.categoryCircleActive]}><Text style={{fontSize:16}}>{i===0?'♬':i===1?'🎼':i===2?'✂':'🍴'}</Text></View><Text style={[styles.categoryName,i===1&&styles.categoryNameActive]}>{x}</Text></Pressable>)}</View><Text style={styles.filterLabel}>Time &amp; Date</Text><View style={styles.filterChoices}><View style={styles.filterChoiceActive}><Text style={styles.filterChoiceActiveText}>Today</Text></View><View style={styles.filterChoice}><Text style={styles.filterChoiceText}>Tomorrow</Text></View><View style={styles.filterChoice}><Text style={styles.filterChoiceText}>This week</Text></View></View><View style={styles.dateChoice}><CalendarDays size={15} color="#6071F4"/><Text style={styles.dateChoiceText}>Choose from calendar</Text><ChevronRight size={14} color="#6071F4"/></View><Text style={styles.filterLabel}>Location</Text><Pressable onPress={() => Linking.openURL('https://www.google.com/maps/search/?api=1&query=New+York+USA')} style={styles.locationChoice}><MapPin size={15} color="#6071F4"/><Text style={styles.locationChoiceText}>New York, USA</Text><ChevronRight size={14} color="#6071F4"/></Pressable><Text style={styles.filterLabel}>Select price range</Text><Text style={styles.priceText}>$20-$120</Text><View style={styles.priceTrack}><View style={styles.priceFill}/><View style={styles.priceKnobLeft}/><View style={styles.priceKnobRight}/></View><View style={styles.filterButtons}><Pressable onPress={onClose} style={styles.resetButton}><Text style={styles.resetText}>RESET</Text></Pressable><Pressable onPress={onClose} style={styles.applyButton}><Text style={styles.applyText}>APPLY</Text></Pressable></View></View></View>
  );
}

function SettingsScreen({ onBack, darkMode, setDarkMode, language, setLanguage }) {
  const languages=LANGUAGES;
  return (
    <View style={[styles.settingsScreen,!darkMode&&refreshStyles.screenSurface,darkMode&&styles.settingsScreenDark]}>
      <View style={[styles.settingsHeader,darkMode&&styles.settingsHeaderDark]}><Pressable onPress={onBack}><ChevronLeft size={20} color={darkMode?'#fff':'#252A34'}/></Pressable><Text style={[styles.settingsTitle,darkMode&&styles.settingsTextDark]}>Settings</Text><View style={{width:20}}/></View>
      <Text style={[styles.settingsSection,darkMode&&styles.settingsTextDark]}>Appearance</Text>
      <View style={[styles.themeCard,darkMode&&styles.settingsCardDark]}>
        <View style={styles.themeIcon}><Text style={styles.themeIconText}>{darkMode?'☾':'☀'}</Text></View>
        <View style={{flex:1}}><Text style={[styles.themeTitle,darkMode&&styles.settingsTextDark]}>{darkMode?'Dark mode':'Light mode'}</Text><Text style={[styles.themeSub,darkMode&&styles.settingsSubDark]}>Choose your app appearance</Text></View>
        <Pressable onPress={()=>setDarkMode(value=>!value)} style={[styles.themeSwitch,darkMode&&styles.themeSwitchOn]}><View style={[styles.themeSwitchKnob,darkMode&&styles.themeSwitchKnobOn]}/></Pressable>
      </View>
      <Text style={[styles.settingsSection,darkMode&&styles.settingsTextDark]}>Language</Text>
      <View style={[styles.languageCard,darkMode&&styles.settingsCardDark]}>{languages.map((item,index)=><Pressable key={item} onPress={()=>setLanguage(item)} style={[styles.languageRow,index<languages.length-1&&styles.languageDivider]}><Text style={[styles.languageName,darkMode&&styles.settingsTextDark]}>{item}</Text><View style={[styles.languageRadio,language===item&&styles.languageRadioActive]}>{language===item&&<View style={styles.languageRadioInner}/>}</View></Pressable>)}</View>
    </View>
  );
}

function NotificationsEmptyScreen({ onBack }) {
  return (
    <View style={[styles.notificationScreen, refreshStyles.screenSurface]}>
      <View style={styles.notificationHeader}><Pressable onPress={onBack}><ChevronLeft size={20} color="#252A34" /></Pressable><Text style={styles.notificationTitle}>Notification</Text><Text style={styles.notificationDots}>⋮</Text></View>
      <View style={styles.notificationEmpty}><View style={styles.notificationBellBubble}><View style={styles.bellCircle}><Bell size={28} color="#6071F4" /></View><View style={styles.zeroBadge}><Text style={styles.zeroBadgeText}>0</Text></View></View><Text style={styles.notificationEmptyTitle}>No Notifications!</Text><Text style={styles.notificationEmptySub}>Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor</Text></View>
    </View>
  );
}

const EVENT_MESSAGES = [
  { eventId: 'international-band-music', sender: 'Event organizer', message: 'A quick reminder: doors open 30 minutes before the concert. See you there!', time: '10 min ago', unread: true },
  { eventId: 'jo-malone', sender: 'Jo Malone team', message: 'We have added a few more activities to the event schedule. Take a look!', time: '1 hr ago', unread: true },
  { eventId: 'city-food-festival', sender: 'Festival team', message: 'The food festival is coming up soon. Bring your friends and come hungry!', time: 'Yesterday', unread: false },
  { eventId: 'live-jazz-night', sender: 'Blue Note Club', message: 'Your event details are ready. We look forward to welcoming you.', time: 'Yesterday', unread: false },
];
const FOLLOWABLE_CONTACTS = [
  { id: 'david-silbia', name: 'David Silbia', color: '#F58A82', initial: 'D', subtitle: 'Event friend' },
  { id: 'ashraf-sayem', name: 'Ashraf Sayem', color: '#7A8FB4', initial: 'A', subtitle: 'Event organizer' },
];

function NotificationsScreen({ onBack, onEvent }) {
  const notifications = HOME_EVENTS.slice(0, 6).map((event, index) => {
    const date = getEventDate(event.daysAhead);
    const remainingDays = Math.max(0, Math.ceil((date.getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000));
    return {
      event,
      title: index % 2 === 0 ? 'Upcoming event reminder' : 'Don’t miss this event',
      message: remainingDays === 0
        ? `${event.title} is happening today.`
        : `${event.title} is coming up in ${remainingDays} ${remainingDays === 1 ? 'day' : 'days'}.`,
      time: index === 0 ? 'Just now' : index < 3 ? `${index * 2} hr ago` : 'Yesterday',
      color: ['#6071F4', '#F4A93B', '#42BFA4', '#F58A82', '#7A8FB4', '#A06BEA'][index],
    };
  });
  return (
    <View style={[eventScreensStyles.screen, refreshStyles.screenSurface]}>
      <View style={eventScreensStyles.header}>
        <Pressable onPress={onBack} style={eventScreensStyles.backButton} accessibilityRole="button" accessibilityLabel="Back to home"><ChevronLeft size={20} color="#252A34" /></Pressable>
        <View style={eventScreensStyles.headerText}><Text style={eventScreensStyles.title}>Notifications</Text><Text style={eventScreensStyles.subtitle}>Updates about upcoming events</Text></View>
      </View>
      <ScrollView contentContainerStyle={eventScreensStyles.listContent} showsVerticalScrollIndicator={false}>
        {notifications.map(({ event, title, message, time, color }) => {
          const date = getEventDate(event.daysAhead);
          return (
            <Pressable key={event.id} onPress={() => onEvent(event)} style={eventScreensStyles.notificationCard} accessibilityRole="button" accessibilityLabel={`${title}: ${event.title}`}>
              <View style={[eventScreensStyles.eventIcon, { backgroundColor: event.color }]}><Text style={eventScreensStyles.eventEmoji}>{event.emoji}</Text><View style={[eventScreensStyles.notificationDot, { backgroundColor: color }]} /></View>
              <View style={eventScreensStyles.cardBody}>
                <View style={eventScreensStyles.cardTitleRow}><Text style={eventScreensStyles.cardTitle}>{title}</Text><Text style={eventScreensStyles.cardTime}>{time}</Text></View>
                <Text style={eventScreensStyles.cardMessage}>{message}</Text>
                <Text style={eventScreensStyles.eventMeta}>{date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {event.venue}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function ContactsScreen({ onBack, followedUserIds, onMessage, onFindPeople }) {
  const contacts = FOLLOWABLE_CONTACTS.filter(contact => followedUserIds.includes(contact.id));
  return (
    <View style={[eventScreensStyles.screen, refreshStyles.screenSurface]}>
      <View style={eventScreensStyles.header}>
        <Pressable onPress={onBack} style={eventScreensStyles.backButton} accessibilityRole="button" accessibilityLabel="Back to home"><ChevronLeft size={20} color="#252A34" /></Pressable>
        <View style={eventScreensStyles.headerText}><Text style={eventScreensStyles.title}>Following</Text><Text style={eventScreensStyles.subtitle}>People you follow</Text></View>
      </View>
      {contacts.length ? (
        <ScrollView contentContainerStyle={eventScreensStyles.listContent} showsVerticalScrollIndicator={false}>
          {contacts.map(contact => (
            <View key={contact.id} style={eventScreensStyles.contactCard}>
              <View style={[eventScreensStyles.contactAvatar, { backgroundColor: contact.color }]}><Text style={eventScreensStyles.contactInitial}>{contact.initial}</Text></View>
              <View style={eventScreensStyles.cardBody}>
                <Text style={eventScreensStyles.cardTitle}>{contact.name}</Text>
                <Text style={eventScreensStyles.cardTime}>{contact.subtitle}</Text>
              </View>
              <Pressable onPress={() => onMessage(contact.id)} style={eventScreensStyles.contactMessageButton} accessibilityRole="button" accessibilityLabel={`Message ${contact.name}`}>
                <MessageSquare size={15} color="#FFFFFF" />
                <Text style={eventScreensStyles.contactMessageText}>Message</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={eventScreensStyles.emptyState}>
          <View style={eventScreensStyles.emptyIcon}><Contact size={28} color="#6048D9" /></View>
          <Text style={eventScreensStyles.emptyTitle}>No followed people yet</Text>
          <Text style={eventScreensStyles.emptyMessage}>Follow someone from an event to see them here and start a conversation.</Text>
          <Pressable onPress={onFindPeople} style={eventScreensStyles.findPeopleButton} accessibilityRole="button"><Text style={eventScreensStyles.findPeopleText}>Find people</Text></Pressable>
        </View>
      )}
    </View>
  );
}

function MessagesScreen({ onBack, followedUserIds, userId, initialContactId }) {
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [selectedContactId, setSelectedContactId] = useState(initialContactId || null);
  const [messageDraft, setMessageDraft] = useState('');
  const [sentMessages, setSentMessages] = useState({});
  const [messageError, setMessageError] = useState('');
  const messagesStorageKey = `ventihub-chat-messages-${userId || 'guest'}`;
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(messagesStorageKey).then(saved => {
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Saved chat messages are invalid.');
      }
      if (active) setSentMessages(parsed);
    }).catch(error => console.error('Could not restore chat messages:', error));
    return () => { active = false; };
  }, [messagesStorageKey]);
  useEffect(() => {
    if (initialContactId && followedUserIds.includes(initialContactId)) {
      setSelectedContactId(initialContactId);
      setSelectedEventId(null);
    }
  }, [followedUserIds, initialContactId]);
  const selectedMessage = EVENT_MESSAGES.find(item => item.eventId === selectedEventId);
  const selectedEvent = HOME_EVENTS.find(event => event.id === selectedEventId);
  const selectedContact = FOLLOWABLE_CONTACTS.find(contact => contact.id === selectedContactId);
  const activeThreadKey = selectedContact ? `contact:${selectedContact.id}` : selectedEvent ? `event:${selectedEvent.id}` : null;
  const threadMessages = activeThreadKey ? sentMessages[activeThreadKey] || [] : [];
  const sendMessage = async () => {
    const message = messageDraft.trim();
    if (!message || !activeThreadKey) return;
    const nextThreads = {
      ...sentMessages,
      [activeThreadKey]: [...threadMessages, { id: `${Date.now()}`, message, time: 'Just now' }],
    };
    setSentMessages(nextThreads);
    setMessageDraft('');
    setMessageError('');
    try {
      await AsyncStorage.setItem(messagesStorageKey, JSON.stringify(nextThreads));
    } catch (error) {
      console.error('Could not save chat message:', error);
      setMessageError('Could not save your message. Please try again.');
    }
  };

  if ((selectedMessage && selectedEvent) || selectedContact) {
    const threadTitle = selectedContact?.name || selectedEvent?.title;
    const threadSubtitle = selectedContact ? 'Direct message' : 'Event updates';
    const eventSentMessages = selectedEvent ? threadMessages : [];
    return (
      <View style={[eventScreensStyles.screen, refreshStyles.screenSurface]}>
        <View style={eventScreensStyles.header}>
          <Pressable onPress={() => { setSelectedEventId(null); setSelectedContactId(null); }} style={eventScreensStyles.backButton} accessibilityRole="button" accessibilityLabel="Back to messages"><ChevronLeft size={20} color="#252A34" /></Pressable>
          <View style={eventScreensStyles.threadEventIcon}>{selectedContact ? <Text style={eventScreensStyles.contactInitial}>{selectedContact.initial}</Text> : <Text style={eventScreensStyles.eventEmoji}>{selectedEvent.emoji}</Text>}</View>
          <View style={eventScreensStyles.headerText}><Text style={eventScreensStyles.title}>{threadTitle}</Text><Text style={eventScreensStyles.subtitle}>{threadSubtitle}</Text></View>
        </View>
        <ScrollView style={eventScreensStyles.threadContent} contentContainerStyle={eventScreensStyles.threadMessages} keyboardShouldPersistTaps="handled">
          {selectedMessage ? <>
            <Text style={eventScreensStyles.threadDate}>{selectedMessage.time}</Text>
            <View style={eventScreensStyles.senderRow}>
              <View style={[eventScreensStyles.senderAvatar, { backgroundColor: selectedEvent.color }]}><Text style={eventScreensStyles.eventEmoji}>{selectedEvent.emoji}</Text></View>
              <View style={eventScreensStyles.messageBubble}>
                <Text style={eventScreensStyles.senderName}>{selectedMessage.sender}</Text>
                <Text style={eventScreensStyles.threadMessage}>{selectedMessage.message}</Text>
              </View>
            </View>
          </> : null}
          {!selectedMessage && !threadMessages.length ? <Text style={eventScreensStyles.threadDate}>Say hello to {selectedContact?.name}.</Text> : null}
          {threadMessages.map(item => (
            <View key={item.id} style={eventScreensStyles.ownMessageRow}>
              <View style={eventScreensStyles.ownMessageBubble}><Text style={eventScreensStyles.ownMessageText}>{item.message}</Text></View>
            </View>
          ))}
          {selectedEvent ? <View style={eventScreensStyles.eventContext}><CalendarDays size={15} color="#6048D9" /><Text style={eventScreensStyles.eventContextText}>{getEventDate(selectedEvent.daysAhead).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} · {selectedEvent.venue}</Text></View> : null}
        </ScrollView>
        {messageError ? <Text style={eventScreensStyles.messageError}>{messageError}</Text> : null}
        <View style={eventScreensStyles.composer}>
          <TextInput value={messageDraft} onChangeText={setMessageDraft} placeholder="Write a message..." style={eventScreensStyles.composerInput} multiline />
          <Pressable onPress={sendMessage} disabled={!messageDraft.trim()} style={[eventScreensStyles.sendButton, !messageDraft.trim() && eventScreensStyles.sendButtonDisabled]} accessibilityRole="button" accessibilityLabel="Send message"><ArrowRight size={17} color="#FFFFFF" /></Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[eventScreensStyles.screen, refreshStyles.screenSurface]}>
      <View style={eventScreensStyles.header}>
        <Pressable onPress={onBack} style={eventScreensStyles.backButton} accessibilityRole="button" accessibilityLabel="Back to home"><ChevronLeft size={20} color="#252A34" /></Pressable>
        <View style={eventScreensStyles.headerText}><Text style={eventScreensStyles.title}>Messages</Text><Text style={eventScreensStyles.subtitle}>Event updates and direct chats</Text></View>
      </View>
      <ScrollView contentContainerStyle={eventScreensStyles.listContent} showsVerticalScrollIndicator={false}>
        {FOLLOWABLE_CONTACTS.filter(contact => followedUserIds.includes(contact.id)).map(contact => {
          const previews = sentMessages[`contact:${contact.id}`] || [];
          const lastMessage = previews[previews.length - 1];
          return (
            <Pressable key={contact.id} onPress={() => setSelectedContactId(contact.id)} style={eventScreensStyles.messageCard} accessibilityRole="button" accessibilityLabel={`Open chat with ${contact.name}`}>
              <View style={[eventScreensStyles.contactAvatar, { backgroundColor: contact.color }]}><Text style={eventScreensStyles.contactInitial}>{contact.initial}</Text></View>
              <View style={eventScreensStyles.cardBody}>
                <View style={eventScreensStyles.cardTitleRow}><Text numberOfLines={1} style={eventScreensStyles.cardTitle}>{contact.name}</Text><Text style={eventScreensStyles.cardTime}>{lastMessage?.time || contact.subtitle}</Text></View>
                <Text numberOfLines={1} style={eventScreensStyles.cardMessage}>{lastMessage?.message || 'Start a conversation'}</Text>
              </View>
            </Pressable>
          );
        })}
        {EVENT_MESSAGES.map(item => {
          const event = HOME_EVENTS.find(candidate => candidate.id === item.eventId);
          if (!event) return null;
          return (
            <Pressable key={item.eventId} onPress={() => { setSelectedEventId(item.eventId); setSelectedContactId(null); }} style={eventScreensStyles.messageCard} accessibilityRole="button" accessibilityLabel={`Open messages for ${event.title}`}>
              <View style={[eventScreensStyles.eventIcon, { backgroundColor: event.color }]}><Text style={eventScreensStyles.eventEmoji}>{event.emoji}</Text></View>
              <View style={eventScreensStyles.cardBody}>
                <View style={eventScreensStyles.cardTitleRow}><Text numberOfLines={1} style={eventScreensStyles.cardTitle}>{item.sender}</Text><Text style={eventScreensStyles.cardTime}>{item.time}</Text></View>
                <Text style={eventScreensStyles.eventMeta}>{event.title}</Text>
                <Text numberOfLines={2} style={eventScreensStyles.cardMessage}>{(sentMessages[`event:${event.id}`] || []).slice(-1)[0]?.message || item.message}</Text>
              </View>
              {item.unread ? <View style={eventScreensStyles.unreadBadge}><Text style={eventScreensStyles.unreadText}>1</Text></View> : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function ScheduleScreen({ onBack, savedEvents, onEvent, onToggleSaved }) {
  const scheduledEvents = savedEvents
    .map(event => ({ ...event, date: getEventDate(event.daysAhead) }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  return (
    <View style={[eventScreensStyles.screen, refreshStyles.screenSurface]}>
      <View style={eventScreensStyles.header}>
        <Pressable onPress={onBack} style={eventScreensStyles.backButton} accessibilityRole="button" accessibilityLabel="Back to home"><ChevronLeft size={20} color="#252A34" /></Pressable>
        <View style={eventScreensStyles.headerText}><Text style={eventScreensStyles.title}>Schedule</Text><Text style={eventScreensStyles.subtitle}>Events you have bookmarked</Text></View>
      </View>
      {scheduledEvents.length ? (
        <ScrollView contentContainerStyle={eventScreensStyles.listContent} showsVerticalScrollIndicator={false}>
          {scheduledEvents.map(event => (
            <View key={event.id} style={eventScreensStyles.scheduleCard}>
              <Pressable onPress={() => onEvent(event)} style={eventScreensStyles.scheduleMain} accessibilityRole="button" accessibilityLabel={`Open ${event.title}`}>
                <View style={[eventScreensStyles.eventIcon, { backgroundColor: event.color }]}><Text style={eventScreensStyles.eventEmoji}>{event.emoji}</Text></View>
                <View style={eventScreensStyles.cardBody}>
                  <Text numberOfLines={2} style={eventScreensStyles.cardTitle}>{event.title}</Text>
                  <Text style={eventScreensStyles.cardMessage}>{event.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {event.venue}</Text>
                  <Text style={eventScreensStyles.eventMeta}>{event.category} · {event.attendees}</Text>
                </View>
              </Pressable>
              <Pressable onPress={() => onToggleSaved(event.id)} style={eventScreensStyles.removeBookmark} accessibilityRole="button" accessibilityLabel={`Remove ${event.title} from schedule`}>
                <Bookmark size={17} color="#6048D9" fill="#6048D9" />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={eventScreensStyles.emptyState}>
          <View style={eventScreensStyles.emptyIcon}><Bookmark size={30} color="#6048D9" /></View>
          <Text style={eventScreensStyles.emptyTitle}>No events in your schedule yet</Text>
          <Text style={eventScreensStyles.emptyMessage}>Tap the bookmark on an event to add it to your schedule.</Text>
        </View>
      )}
    </View>
  );
}

const eventScreensStyles = StyleSheet.create({
  screen: { flex: 1 },
  header: { minHeight: 78, paddingHorizontal: 18, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#EEEAF7' },
  backButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#F1EEFF', alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  title: { fontSize: 17, fontWeight: '800', color: '#252A34' },
  subtitle: { marginTop: 4, fontSize: 10, color: '#858D9C' },
  listContent: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24 },
  notificationCard: { minHeight: 98, marginBottom: 10, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EEEAF7', borderRadius: 16, shadowColor: '#493E72', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  eventIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  eventEmoji: { fontSize: 23 },
  notificationDot: { position: 'absolute', right: -2, top: -2, width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: '#FFFFFF' },
  cardBody: { flex: 1 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7 },
  cardTitle: { flex: 1, fontSize: 11, fontWeight: '800', color: '#303544' },
  cardTime: { fontSize: 8, color: '#9AA2AF' },
  cardMessage: { marginTop: 5, fontSize: 10, lineHeight: 15, color: '#626B7B' },
  eventMeta: { marginTop: 5, fontSize: 8, color: '#6048D9', fontWeight: '700' },
  messageCard: { minHeight: 82, marginBottom: 9, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EEEAF7', borderRadius: 15 },
  unreadBadge: { width: 19, height: 19, borderRadius: 10, backgroundColor: '#654FE2', alignItems: 'center', justifyContent: 'center' },
  unreadText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF' },
  threadEventIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1EEFF' },
  threadContent: { flex: 1 },
  threadMessages: { padding: 18, flexGrow: 1 },
  threadDate: { marginTop: 14, marginBottom: 18, fontSize: 9, color: '#9299A7', textAlign: 'center' },
  senderRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  senderAvatar: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  messageBubble: { maxWidth: '84%', padding: 13, borderRadius: 15, borderBottomLeftRadius: 4, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EEEAF7' },
  senderName: { fontSize: 9, fontWeight: '800', color: '#6048D9' },
  threadMessage: { marginTop: 6, fontSize: 12, lineHeight: 18, color: '#3E4655' },
  ownMessageRow: { alignItems: 'flex-end', marginTop: 12 },
  ownMessageBubble: { maxWidth: '84%', paddingHorizontal: 13, paddingVertical: 10, borderRadius: 16, borderBottomRightRadius: 4, backgroundColor: '#654FE2' },
  ownMessageText: { fontSize: 12, lineHeight: 18, color: '#FFFFFF' },
  composer: { minHeight: 64, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: '#EEEAF7', backgroundColor: '#FFFFFF' },
  composerInput: { flex: 1, maxHeight: 90, minHeight: 42, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 21, backgroundColor: '#F5F3FA', fontSize: 12, color: '#303544' },
  sendButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: '#654FE2' },
  sendButtonDisabled: { backgroundColor: '#B9B2D7' },
  messageError: { paddingHorizontal: 16, paddingTop: 6, fontSize: 10, color: '#B42318' },
  contactCard: { minHeight: 76, marginBottom: 10, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EEEAF7', borderRadius: 15 },
  contactAvatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  contactInitial: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  contactMessageButton: { minHeight: 36, paddingHorizontal: 12, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#654FE2' },
  contactMessageText: { fontSize: 10, fontWeight: '700', color: '#FFFFFF' },
  findPeopleButton: { minHeight: 40, marginTop: 18, paddingHorizontal: 20, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#654FE2' },
  findPeopleText: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  eventContext: { marginTop: 20, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, backgroundColor: '#F1EEFF' },
  eventContextText: { flex: 1, fontSize: 10, lineHeight: 14, color: '#6048D9', fontWeight: '700' },
  scheduleCard: { minHeight: 92, marginBottom: 10, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EEEAF7', borderRadius: 15 },
  scheduleMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 11 },
  removeBookmark: { width: 34, height: 38, alignItems: 'center', justifyContent: 'center' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 50 },
  emptyIcon: { width: 68, height: 68, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1EEFF' },
  emptyTitle: { marginTop: 18, fontSize: 15, fontWeight: '800', color: '#303544', textAlign: 'center' },
  emptyMessage: { marginTop: 8, fontSize: 11, lineHeight: 16, color: '#858D9C', textAlign: 'center' },
});

function InviteFriendsScreen({ onClose, locationAddress }) {
  const [query, setQuery] = useState('');
  const [invited, setInvited] = useState([]);
  const nearbyPeople = [
    { name: 'Alex Lee', location: 'Nearby area', distance: '1.2 km', initial: 'A', color: '#6071F4' },
    { name: 'Michael Ullasi', location: 'Nearby area', distance: '2.4 km', initial: 'M', color: '#F4A93B' },
    { name: 'Cristofer Nolan', location: 'Nearby area', distance: '3.1 km', initial: 'C', color: '#42BFA4' },
    { name: 'David Silbia', location: 'Nearby area', distance: '4.8 km', initial: 'D', color: '#F58A82' },
    { name: 'Ashraf Sayem', location: 'Nearby area', distance: '6.5 km', initial: 'A', color: '#7A8FB4' },
    { name: 'Rocks Velkeinjen', location: 'Nearby area', distance: '8.3 km', initial: 'R', color: '#E9A9B8' },
  ];
  const newPeople = [
    { name: 'Linh Tran', location: 'Nearby area', distance: '1.8 km', initial: 'L', color: '#A06BEA' },
    { name: 'Minh Nguyen', location: 'Nearby area', distance: '3.6 km', initial: 'M', color: '#4F9CFF' },
    { name: 'Sofia Pham', location: 'Nearby area', distance: '5.2 km', initial: 'S', color: '#FF9B5F' },
    { name: 'Bao Nguyen', location: 'Nearby area', distance: '6.7 km', initial: 'B', color: '#42BFA4' },
    { name: 'Emily Tran', location: 'Nearby area', distance: '7.9 km', initial: 'E', color: '#E07A91' },
    { name: 'Tuan Pham', location: 'Nearby area', distance: '9.3 km', initial: 'T', color: '#7A8FB4' },
  ];
  const filterPeople = people => people.filter(person => `${person.name} ${person.location}`.toLowerCase().includes(query.trim().toLowerCase()));
  const toggleInvite = name => setInvited(values => values.includes(name) ? values.filter(person => person !== name) : [...values, name]);
  const renderPerson = person => {
    const isInvited = invited.includes(person.name);
    return (
      <View key={person.name} style={styles.invitePersonRow}>
        <View style={[styles.inviteAvatar, { backgroundColor: person.color }]}><Text style={styles.inviteAvatarText}>{person.initial}</Text></View>
        <View style={styles.invitePersonDetails}>
          <Text style={styles.invitePersonName}>{person.name}</Text>
          <Text style={styles.invitePersonLocation}>{person.location} · {person.distance}</Text>
        </View>
        <Pressable onPress={() => toggleInvite(person.name)} accessibilityRole="button" accessibilityState={{ selected: isInvited }} style={[styles.personInviteButton, isInvited && styles.personInvitedButton]}>
          <Text style={[styles.personInviteButtonText, isInvited && styles.personInvitedButtonText]}>{isInvited ? 'Đã mời' : 'Mời'}</Text>
        </Pressable>
      </View>
    );
  };
  return (
    <View style={styles.invitePage}>
      <View style={styles.invitePageHeader}>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Back" style={styles.inviteBackButton}><ChevronLeft size={20} color="#252A34" /></Pressable>
        <View style={styles.inviteHeaderText}><Text style={styles.invitePageTitle}>Mời bạn bè</Text><Text style={styles.invitePageSubtitle}>Tìm bạn bè gần đây hoặc làm quen người mới</Text></View>
      </View>
      <View style={styles.inviteSearchBar}><Search size={16} color="#98A2B3" /><TextInput value={query} onChangeText={setQuery} placeholder="Tìm tên hoặc khu vực" style={styles.inviteSearchInput} /></View>
      <ScrollView style={styles.invitePageList} showsVerticalScrollIndicator={false}>
        <View style={styles.inviteLocationBanner}><MapPin size={15} color="#6071F4" /><Text style={styles.inviteLocationText}>Gần {locationAddress || 'vị trí bạn chọn'}</Text></View>
        <View style={styles.inviteSectionHeading}><View><Text style={styles.inviteSectionTitle}>Bạn bè gần bạn</Text><Text style={styles.inviteSectionSub}>Mọi người quanh khu vực, gần đến xa</Text></View><Text style={styles.inviteSectionCount}>{filterPeople(nearbyPeople).length}</Text></View>
        {filterPeople(nearbyPeople).map(person => renderPerson(person))}
        <View style={[styles.inviteSectionHeading, styles.inviteStrangersHeading]}><View><Text style={styles.inviteSectionTitle}>Mời người lạ</Text><Text style={styles.inviteSectionSub}>Làm quen người mới trong khu vực</Text></View><Text style={styles.inviteSectionCount}>{filterPeople(newPeople).length}</Text></View>
        {filterPeople(newPeople).map(renderPerson)}
        {!filterPeople(nearbyPeople).length && !filterPeople(newPeople).length ? <Text style={styles.inviteNoResults}>Không tìm thấy ai. Hãy thử tên hoặc khu vực khác.</Text> : null}
      </ScrollView>
      {invited.length ? <View style={styles.inviteSelectionFooter}><Text style={styles.inviteSelectionText}>{invited.length} đã mời</Text><Pressable onPress={onClose} style={styles.inviteSendButton}><Text style={styles.inviteSendButtonText}>Xong</Text><ArrowRight size={15} color="#fff" /></Pressable></View> : null}
    </View>
  );
}

function ShareScreen({ onClose }) {
  const items=[['▣','Copy Link','#6071F4'],['◉','WhatsApp','#29CDB3'],['f','Facebook','#1877F2'],['⌁','Messenger','#6071F4'],['♥','Twitter','#55ACEE'],['◎','Instagram','#E84A8A'],['S','Skype','#20AEE5'],['●','Message','#6071F4']];
  return (
    <View style={styles.shareOverlay}>
      <View style={styles.shareSheet}>
        <Text style={styles.shareTitle}>Share with friends</Text>
        <View style={styles.shareGrid}>{items.map(([icon,label,color])=><Pressable key={label} style={styles.shareItem}><View style={[styles.shareIcon,{backgroundColor:color+'18'}]}><Text style={[styles.shareIconText,{color}]}>{icon}</Text></View><Text style={styles.shareLabel}>{label}</Text></Pressable>)}</View>
        <Pressable onPress={onClose} style={styles.shareCancel}><Text style={styles.shareCancelText}>CANCEL</Text></Pressable>
      </View>
    </View>
  );
}

function AccountAvatar({ user, profile, size, style }) {
  const isDefaultAccount = user?.email?.trim().toLowerCase() === DEFAULT_PROFILE_AVATAR_EMAIL;
  const source = profile?.avatarImage
    ? { uri: profile.avatarImage }
    : isDefaultAccount
      ? require('./assets/profile-avatar.png')
      : null;
  const avatarStyle = [{ width: size, height: size, borderRadius: size / 2 }, style];

  if (source) {
    return <Image source={source} style={avatarStyle} resizeMode="cover" />;
  }

  const initial = Array.from(user?.fullName?.trim() || 'U')[0]?.toUpperCase() || 'U';
  return <View style={[{ backgroundColor: '#4A5568', alignItems: 'center', justifyContent: 'center' }, ...avatarStyle]}><Text style={{ color: '#fff', fontSize: size * 0.4, fontWeight: '800' }}>{initial}</Text></View>;
}

function ProfileScreen({ own = false, onBack, onTab, user, profile, onSaveProfile, onToggleFollow, followedUserIds = [] }) {
  const [tab,setTab]=useState('ABOUT');
  const [editing,setEditing]=useState(false);
  const [aboutDraft,setAboutDraft]=useState('');
  const [interestsDraft,setInterestsDraft]=useState('');
  const [saving,setSaving]=useState(false);
  const [avatarBusy,setAvatarBusy]=useState(false);
  const [profileError,setProfileError]=useState('');
  const [followBusy,setFollowBusy]=useState(false);
  const [followError,setFollowError]=useState('');
  const isFollowingDavid=followedUserIds.includes('david-silbia');
  const toggleFollowDavid=async()=>{
    if(followBusy || !onToggleFollow) return;
    setFollowBusy(true);
    setFollowError('');
    try {
      await onToggleFollow('david-silbia');
    } catch(error) {
      console.error('Could not update follow status:', error);
      setFollowError('Could not update follow status. Please try again.');
    } finally {
      setFollowBusy(false);
    }
  };
  useEffect(() => {
    if (!editing) {
      setAboutDraft(profile?.about || '');
      setInterestsDraft(profile?.interests || '');
    }
  }, [editing, profile]);
  const changeTab=(value)=>{setTab(value); if(onTab) onTab(value);};
  const toggleEditing=async()=>{
    if(!editing){setProfileError('');setEditing(true);return;}
    setSaving(true);
    setProfileError('');
    try {
      await onSaveProfile({about:aboutDraft.trim(),interests:interestsDraft.trim()});
      setEditing(false);
    } catch(error) {
      setProfileError(error.message);
    } finally {
      setSaving(false);
    }
  };
  const pickAvatar=async()=>{
    setAvatarBusy(true);
    setProfileError('');
    try {
      const result=await ImagePicker.launchImageLibraryAsync({
        mediaTypes:['images'],
        allowsEditing:true,
        aspect:[1,1],
        quality:0.6,
        base64:true,
      });
      if(result.canceled) return;
      const asset=result.assets[0];
      if(!asset.base64) throw new Error('The selected image could not be read.');
      await onSaveProfile({avatarImage:`data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`});
    } catch(error) {
      setProfileError(`Could not update profile photo: ${error.message}`);
    } finally {
      setAvatarBusy(false);
    }
  };
  const removeAvatar=async()=>{
    setAvatarBusy(true);
    setProfileError('');
    try {
      await onSaveProfile({avatarImage:null});
    } catch(error) {
      setProfileError(`Could not remove profile photo: ${error.message}`);
    } finally {
      setAvatarBusy(false);
    }
  };
  const eventRows=[
    ['A virtual evening of smooth jazz','1ST MAY-SAT 2:00 PM','🌸'],
    ['Jo Malone London’s mother’s day','SAT MAY 1, 2:00 PM','🎨'],
    ['Women’s leadership conference','SAT, APR 24, 1:00 PM','🌺'],
  ];
  const reviews=[
    ['Rocks Velkeinjen','Cinems is the ultimate experience to see new movies in Gold Class or Vimax. Find a cinema near you.'],
    ['Angelina Zolly','Cinems is the ultimate experience to see new movies in Gold Class or Vimax. Find a cinema near you.'],
  ];
  return (
    <ScrollView style={[styles.profileScreen, refreshStyles.screenSurface]} contentContainerStyle={styles.profileContent}>
      <View style={styles.profileHeader}><Pressable onPress={onBack} style={styles.profileBack}><ChevronLeft size={20} color="#252A34" /></Pressable><Text style={styles.profileHeaderTitle}>{own?'My Profile':'Profile'}</Text><Pressable style={styles.profileMoreButton}><Text style={styles.profileMore}>•••</Text></Pressable></View>
      <View style={styles.profileMain}>
        <Pressable onPress={own ? pickAvatar : undefined} disabled={!own || avatarBusy} style={styles.profilePhotoWrap} accessibilityRole={own ? 'button' : undefined} accessibilityLabel={own ? 'Change profile photo' : undefined}>
          {own ? <AccountAvatar user={user} profile={profile} size={86} /> : <Image source={require('./assets/profile-avatar.png')} style={styles.profilePhotoImage} resizeMode="cover" />}
        </Pressable>
        {own && <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}><Pressable onPress={pickAvatar} disabled={avatarBusy} style={{ padding: 4 }}><Text style={{ fontSize: 10, fontWeight: '700', color: '#6071F4' }}>{avatarBusy?'Loading photo...':'Change photo'}</Text></Pressable>{profile?.avatarImage && <Pressable onPress={removeAvatar} disabled={avatarBusy} style={{ padding: 4 }}><Text style={{ fontSize: 10, fontWeight: '700', color: '#737B8C' }}>Remove photo</Text></Pressable>}</View>}
        <Text style={styles.profileName}>{own ? (user?.fullName || 'User') : 'David Silbia'}</Text>
        {!own && <View style={styles.profileActions}><Pressable disabled={followBusy || !onToggleFollow} onPress={toggleFollowDavid} style={[styles.followButtonMain, isFollowingDavid && refreshStyles.profileFollowActive]} accessibilityRole="button" accessibilityState={{ selected: isFollowingDavid }}><User size={14} color={isFollowingDavid ? '#6048D9' : '#fff'}/><Text style={[styles.followButtonText, isFollowingDavid && refreshStyles.profileFollowTextActive]}>{followBusy?'...':isFollowingDavid?'Following':'Follow'}</Text></Pressable><Pressable style={styles.messageButton}><MessageSquare size={14} color="#6071F4"/><Text style={styles.messageButtonText}>Messages</Text></Pressable></View>}
        {!own && followError ? <Text style={{ fontSize: 10, color: '#D14343', marginTop: 7 }}>{followError}</Text> : null}
        <View style={styles.profileStats}><View style={styles.profileStat}><Text style={styles.profileStatNum}>{own ? (Number.isInteger(profile?.following) ? profile.following + followedUserIds.length : '—') : 350}</Text><Text style={styles.profileStatLabel}>Following</Text></View><View style={styles.profileStat}><Text style={styles.profileStatNum}>{own ? (profile?.followers ?? '—') : 346 + (isFollowingDavid ? 1 : 0)}</Text><Text style={styles.profileStatLabel}>Followers</Text></View></View>
        {own && <Pressable disabled={saving} onPress={toggleEditing} style={styles.editProfileButton}><Text style={styles.editProfileIcon}>{editing?'✓':'✎'}</Text><Text style={styles.editProfileText}>{saving?'Saving...':editing?'Save profile':'Edit Profile'}</Text></Pressable>}
        {own && profileError ? <Text style={{ fontSize: 10, color: '#D14343', marginTop: 8, marginHorizontal: 12, textAlign: 'center' }}>{profileError}</Text> : null}
      </View>
      {!own && <View style={styles.profileTabs}>{['ABOUT','EVENT','REVIEWS'].map(value=><Pressable key={value} onPress={()=>changeTab(value)} style={styles.profileTab}><Text style={[styles.profileTabText,tab===value&&styles.profileTabTextActive]}>{value}</Text>{tab===value&&<View style={styles.profileTabUnderline}/>}</Pressable>)}</View>}
      {(own || tab==='ABOUT') && <View style={styles.profileAbout}><Text style={styles.profileSectionTitle}>About me</Text>{own && editing ? <TextInput multiline value={aboutDraft} onChangeText={setAboutDraft} placeholder="Write something about yourself" placeholderTextColor="#A6AAB3" style={[styles.profileAboutText,{minHeight:66,borderWidth:1,borderColor:'#EAECF0',borderRadius:8,padding:10,textAlignVertical:'top'}]} /> : <Text style={styles.profileAboutText}>{own ? (profile?.about || '') : 'Enjoy your favorite dishes and a lovely time with friends and family. Great food from local food trucks will be available for purchase.'}</Text>}{own && <><View style={styles.profileSectionHeading}><Text style={styles.profileSectionTitle}>Interests</Text></View>{editing ? <TextInput value={interestsDraft} onChangeText={setInterestsDraft} placeholder="Add interests, separated by commas" placeholderTextColor="#A6AAB3" style={[styles.profileAboutText,{minHeight:42,borderWidth:1,borderColor:'#EAECF0',borderRadius:8,padding:10}]} /> : <View style={styles.interestsRow}>{(profile?.interests || '').split(',').map(item=>item.trim()).filter(Boolean).map((item,i)=><View key={`${item}-${i}`} style={[styles.interestChip,i===1&&styles.interestChipPink]}><Text style={styles.interestChipText}>{item}</Text></View>)}</View>}</>}</View>}
      {!own && tab==='EVENT' && <View style={styles.profileEventList}>{eventRows.map(([title,date,emoji])=><Pressable key={title} style={styles.profileEventRow}><View style={styles.profileEventThumb}><Text style={{fontSize:30}}>{emoji}</Text></View><View style={{flex:1}}><Text style={styles.profileEventDate}>{date}</Text><Text style={styles.profileEventTitle}>{title}</Text></View></Pressable>)}</View>}
      {!own && tab==='REVIEWS' && <View style={styles.profileReviews}>{reviews.map(([reviewer,text])=><View key={reviewer} style={styles.reviewRow}><View style={styles.reviewAvatar}><Text>{reviewer[0]}</Text></View><View style={{flex:1}}><View style={styles.reviewNameRow}><Text style={styles.reviewName}>{reviewer}</Text><Text style={styles.reviewTime}>10 Feb.</Text></View><Text style={styles.reviewStars}>★★★★★</Text><Text style={styles.reviewText}>{text}</Text></View></View>)}</View>}
    </ScrollView>
  );
}

function ExploreNextScreen() {
  return (
    <ScrollView style={styles.onboardingScroll} contentContainerStyle={styles.onboardingScrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.nextHeader}>
        <View style={styles.nextSearch}><Search size={12} color="#98A2B3" /><Text style={styles.nextSearchText}>Search Harare Nightclub</Text><View style={styles.nextPlus}><Text style={styles.nextPlusText}>+</Text></View></View>
        <View style={styles.nextPills}><View style={[styles.nextPill,{backgroundColor:'#F5EEFF'}]}><Text style={styles.nextPillText}>♫ Sports</Text></View><View style={[styles.nextPill,{backgroundColor:'#FFF2E8'}]}><Text style={styles.nextPillText}>♫ Music</Text></View><View style={[styles.nextPill,{backgroundColor:'#EAF4F0'}]}><Text style={styles.nextPillText}>⌂ Food</Text></View></View>
      </View>
      <View style={styles.mapArea}>
        <MapIllustration />
        <Pressable onPress={() => Linking.openURL('https://www.google.com/maps/search/?api=1&query=events+near+New+York')} style={styles.mapCard}><Text style={styles.mapCardTitle}>World Travels</Text><Text style={styles.mapCardSub}>Event Hotel Worldcity</Text></Pressable>
      </View>
    </ScrollView>
  );
}

export default function App() {
  const [page, setPage] = useState(0);
  const screenTransition = useRef(new Animated.Value(1)).current;
  const previousPage = useRef(0);
  useLayoutEffect(() => {
    const movingForward = page >= previousPage.current;
    previousPage.current = page;
    screenTransition.setValue(movingForward ? 46 : -46);
    const animation = Animated.timing(screenTransition, {
      toValue: 0,
      duration: 360,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [page, screenTransition]);
  const [selectedEvent, setSelectedEvent] = useState(HOME_EVENTS[0]);
  const [searchReturnPage, setSearchReturnPage] = useState(7);
  const [showSplash, setShowSplash] = useState(true);
  useEffect(() => { const t=setTimeout(()=>setShowSplash(false),1300); return()=>clearTimeout(t); }, []);
  useEffect(() => {
    if (showSplash || page >= 2) return;
    const timer = setTimeout(() => setPage(current => Math.min(current + 1, 2)), 3000);
    return () => clearTimeout(timer);
  }, [page, showSplash]);
  const [authUser, setAuthUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [accountProfile, setAccountProfile] = useState(null);
  const [locationAddress, setLocationAddress] = useState('');
  const [locationCoordinates, setLocationCoordinates] = useState(null);
  const [mapCategory, setMapCategory] = useState('Sports');
  const [settingLocation, setSettingLocation] = useState(false);
  const [inviteReturnPage, setInviteReturnPage] = useState(7);
  const [savedEventIds, setSavedEventIds] = useState([]);
  const [followedUserIds, setFollowedUserIds] = useState([]);
  const [initialMessageContactId, setInitialMessageContactId] = useState(null);
  const [homeTab, setHomeTab] = useState('explore');
  useEffect(() => {
    let active = true;
    const restoreLocation = async () => {
      try {
        const [address, serializedCoordinates] = await Promise.all([
          AsyncStorage.getItem('ventihub-location-address'),
          AsyncStorage.getItem('ventihub-location-coordinates'),
        ]);
        if (!active) return;
        if (address) setLocationAddress(address);
        if (serializedCoordinates) {
          const coordinates = JSON.parse(serializedCoordinates);
          if (
            !Number.isFinite(coordinates.latitude)
            || coordinates.latitude < -90
            || coordinates.latitude > 90
            || !Number.isFinite(coordinates.longitude)
            || coordinates.longitude < -180
            || coordinates.longitude > 180
          ) {
            throw new Error('Saved location coordinates are invalid.');
          }
          setLocationCoordinates(coordinates);
        }
      } catch (error) {
        console.error('Could not restore saved location:', error);
      }
    };
    restoreLocation();
    return () => { active = false; };
  }, []);
  useEffect(() => {
    let active = true;
    setSavedEventIds([]);
    const storageKey = `ventihub-saved-events-${authUser?.id || 'guest'}`;
    AsyncStorage.getItem(storageKey).then(saved => {
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new Error('Saved events data is invalid.');
      const validIds = parsed.filter(id => HOME_EVENTS.some(event => event.id === id));
      if (active) setSavedEventIds(validIds);
    }).catch(error => console.error('Could not restore saved events:', error));
    return () => { active = false; };
  }, [authUser?.id]);
  useEffect(() => {
    let active = true;
    setFollowedUserIds([]);
    const storageKey = `ventihub-followed-users-${authUser?.id || 'guest'}`;
    AsyncStorage.getItem(storageKey).then(saved => {
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.some(id => typeof id !== 'string')) {
        throw new Error('Saved follow data is invalid.');
      }
      const validIds = parsed.filter(id => id === 'david-silbia' || id === 'ashraf-sayem');
      if (active) setFollowedUserIds([...new Set(validIds)]);
    }).catch(error => console.error('Could not restore followed users:', error));
    return () => { active = false; };
  }, [authUser?.id]);
  useEffect(() => {
    let active = true;
    if (!authUser) {
      setAccountProfile(null);
      return () => { active = false; };
    }

    setAccountProfile(null);
    const storageKey = `ventihub-profile-${authUser.id}`;
    AsyncStorage.getItem(storageKey).then(async saved => {
      const profile = saved ? normalizeAccountProfile(JSON.parse(saved)) : createAccountProfile();
      if (!saved) await AsyncStorage.setItem(storageKey, JSON.stringify(profile));
      if (active) setAccountProfile(profile);
    }).catch(error => {
      console.error('Could not restore account profile:', error);
    });

    return () => { active = false; };
  }, [authUser?.id]);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem('ventihub-token').then(async token => {
      if (!token) return;
      try {
        const result = await requestAuth('/auth/me', null, token);
        if (active) {
          setAuthToken(token);
          setAuthUser(result.user);
          setPage(7);
        }
      } catch {
        await AsyncStorage.removeItem('ventihub-token');
      }
    }).catch(error => console.error('Could not restore saved session:', error));
    return () => { active = false; };
  }, []);
  const [drawer, setDrawer] = useState(false);
  const drawerTransition = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!drawer) return undefined;
    drawerTransition.setValue(0);
    const animation = Animated.timing(drawerTransition, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [drawer, drawerTransition]);
  const closeDrawer = onClosed => {
    const animation = Animated.timing(drawerTransition, {
      toValue: 0,
      duration: 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (!finished) return;
      setDrawer(false);
      onClosed?.();
    });
  };
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguageState] = useState('English');
  useEffect(() => {
    AsyncStorage.getItem('ventihub-language').then(savedLanguage => {
      if (LANGUAGES.includes(savedLanguage)) setLanguageState(savedLanguage);
    }).catch(error => console.error('Could not restore saved language:', error));
  }, []);
  const setLanguage = languageChoice => {
    setLanguageState(languageChoice);
    AsyncStorage.setItem('ventihub-language', languageChoice)
      .catch(error => console.error('Could not save selected language:', error));
  };
  const saveAccountProfile = async updates => {
    if (!authUser) throw new Error('You must be signed in to edit your profile.');
    const nextProfile = { ...(accountProfile || createAccountProfile()), ...updates };
    await AsyncStorage.setItem(`ventihub-profile-${authUser.id}`, JSON.stringify(nextProfile));
    setAccountProfile(nextProfile);
  };
  const toggleFollowUser = async userId => {
    if (userId !== 'david-silbia' && userId !== 'ashraf-sayem') {
      throw new Error('This profile cannot be followed.');
    }
    const nextIds = followedUserIds.includes(userId)
      ? followedUserIds.filter(id => id !== userId)
      : [...followedUserIds, userId];
    await AsyncStorage.setItem(
      `ventihub-followed-users-${authUser?.id || 'guest'}`,
      JSON.stringify(nextIds),
    );
    setFollowedUserIds(nextIds);
  };
  const toggleSavedEvent = async eventId => {
    const nextIds = savedEventIds.includes(eventId)
      ? savedEventIds.filter(id => id !== eventId)
      : [...savedEventIds, eventId];
    setSavedEventIds(nextIds);
    try {
      await AsyncStorage.setItem(`ventihub-saved-events-${authUser?.id || 'guest'}`, JSON.stringify(nextIds));
    } catch (error) {
      console.error('Could not save event list:', error);
      setSavedEventIds(savedEventIds);
    }
  };
  const savedEvents = HOME_EVENTS.filter(event => savedEventIds.includes(event.id));
  const openNearbyMap = category => {
    setMapCategory(category);
    setSettingLocation(false);
    setPage(9);
  };
  const openLocationPicker = () => {
    setSettingLocation(true);
    setPage(9);
  };
  const openInviteFriends = returnPage => {
    setInviteReturnPage(returnPage);
    setPage(20);
  };
  const openEvent = event => {
    setSelectedEvent(event);
    setPage(8);
  };
  const openSearch = returnPage => {
    setSearchReturnPage(returnPage);
    setPage(10);
  };
  const saveLocationAddress = async (address, coordinates) => {
    await AsyncStorage.multiSet([
      ['ventihub-location-address', address],
      ['ventihub-location-coordinates', coordinates ? JSON.stringify(coordinates) : ''],
    ]);
    setLocationAddress(address);
    setLocationCoordinates(coordinates || null);
    setSettingLocation(false);
    setHomeTab('explore');
    setPage(7);
  };
  const clearLocationAddress = async () => {
    await AsyncStorage.multiRemove(['ventihub-location-address', 'ventihub-location-coordinates']);
    setLocationAddress('');
    setLocationCoordinates(null);
  };
  const next = () => setPage(p => Math.min(p+1,22));
  const completeAuth = async (result, remember = true) => {
    setAuthToken(result.token);
    setAuthUser(result.user);
    setHomeTab('explore');
    if (remember) await AsyncStorage.setItem('ventihub-token', result.token);
    else await AsyncStorage.removeItem('ventihub-token');
    setAuthError('');
    setPage(7);
  };
  const signIn = async ({ email, password, remember }) => {
    setAuthBusy(true);
    setAuthError('');
    try {
      const result = await requestAuth('/auth/login', { email, password });
      await completeAuth(result, remember);
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthBusy(false);
    }
  };
  const register = async ({ fullName, email, password, confirmPassword }) => {
    setAuthError('');
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const result = await requestAuth('/auth/register', { fullName, email, password });
      await completeAuth(result);
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthBusy(false);
    }
  };
  const signOut = async () => {
    try {
      await AsyncStorage.removeItem('ventihub-token');
      setAuthUser(null);
      setAuthToken(null);
      setAuthError('');
      setDrawer(false);
      setHomeTab('explore');
      setPage(3);
    } catch (error) {
      setAuthError(`Could not sign out: ${error.message}`);
    }
  };
  const socialLogin = provider => {
    setAuthError(`${provider} sign-in needs Firebase OAuth configuration before it can be used.`);
  };
  if (showSplash) return <><StatusBar style="dark"/><Splash/></>;
  const onboarding = page < 3;
  return (
    <LanguageContext.Provider value={language}>
    <View style={[styles.app, refreshStyles.app]}>
      <StatusBar style="dark" />
      <View style={[styles.canvas, refreshStyles.canvas]}>
        <Animated.View style={[styles.screenTransition, {
          transform: [{ translateX: screenTransition }],
        }]}>
        {page === 0 && <View style={styles.phoneFrame}><DiscoverScreen /></View>}
        {page === 1 && <View style={styles.phoneFrame}><CalendarScreen /></View>}
        {page === 2 && <View style={styles.phoneFrame}><ExploreNextScreen /></View>}
        {page === 3 && <LoginScreen onSignUp={() => {setAuthError('');setPage(4);}} onForgot={() => setPage(6)} onSignIn={signIn} onSocial={socialLogin} error={authError} busy={authBusy} />}
        {page === 4 && <SignUpScreen onSignIn={() => {setAuthError('');setPage(3);}} onRegister={register} onSocial={socialLogin} error={authError} busy={authBusy} />}
        {page === 5 && <VerificationScreen onBack={() => setPage(4)} onContinue={() => setPage(3)} />}
        {page === 6 && <ResetPasswordScreen onBack={() => setPage(3)} />}
        {page === 7 && (drawer ? <View style={[styles.drawerOverlay, { backgroundColor: 'transparent' }]}><Animated.View pointerEvents="none" style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(15,23,42,0.28)', opacity: drawerTransition }]} /><Animated.View style={[styles.drawerPanel, { transform: [{ translateX: drawerTransition.interpolate({ inputRange: [0, 1], outputRange: [-Math.min(width, 430) * 0.72, 0] }) }] }]}><DrawerScreen user={authUser} profile={accountProfile} onClose={() => closeDrawer()} onSignOut={() => closeDrawer(signOut)} onNavigate={() => closeDrawer(() => setHomeTab('profile'))} onNotifications={() => closeDrawer(() => setPage(19))} onMessages={() => closeDrawer(() => { setInitialMessageContactId(null); setPage(24); })} onSchedule={() => closeDrawer(() => setPage(25))} onBookmark={() => closeDrawer(() => setHomeTab('saved'))} onContacts={() => closeDrawer(() => setPage(26))} onSettings={() => closeDrawer(() => setPage(22))} /></Animated.View><Animated.View style={[styles.drawerBackdrop, { opacity: drawerTransition }]}><Pressable style={styles.drawerBackdrop} onPress={() => closeDrawer()} accessibilityRole="button" accessibilityLabel="Close menu" /></Animated.View></View> : <MainHomeScreen activeTab={homeTab} onNavigate={setHomeTab} user={authUser} profile={accountProfile} onSaveProfile={saveAccountProfile} savedEventIds={savedEventIds} savedEvents={savedEvents} onToggleSaved={toggleSavedEvent} onToggleFollow={toggleFollowUser} followedUserIds={followedUserIds} onMenu={() => setDrawer(true)} onDetail={openEvent} onNotifications={() => setPage(19)} onOpenSearch={() => openSearch(7)} onOpenNearbyMap={openNearbyMap} onOpenLocationPicker={openLocationPicker} onShowAllEvents={() => setPage(12)} onInviteFriends={() => openInviteFriends(7)} locationAddress={locationAddress} />)}
        {page === 8 && <EventDetailScreen event={selectedEvent} onBack={() => setPage(7)} onInvite={() => openInviteFriends(8)} onShare={() => setPage(21)} onBuyTicket={() => setPage(23)} onToggleFollow={toggleFollowUser} followed={followedUserIds.includes('ashraf-sayem')} />}
        {page === 9 && <MapScreen onBack={() => setPage(7)} category={mapCategory} onCategoryChange={setMapCategory} locationAddress={locationAddress} locationCoordinates={locationCoordinates} onSaveLocation={saveLocationAddress} onClearLocation={clearLocationAddress} settingLocation={settingLocation} />}
        {page === 10 && <SearchScreen onBack={() => setPage(searchReturnPage)} onResult={openEvent} />}
        {page === 11 && <NoEventScreen onBack={() => setPage(10)} onExplore={() => setPage(12)} />}
        {page === 12 && <EventsScreen onBack={() => setPage(7)} onEvent={openEvent} locationAddress={locationAddress} />}
        {page === 13 && <FilterScreen onClose={() => setPage(12)} />}
        {page === 14 && <ProfileScreen key={authUser?.id || 'guest'} own user={authUser} profile={accountProfile} onSaveProfile={saveAccountProfile} onBack={() => setPage(7)} onToggleFollow={toggleFollowUser} followedUserIds={followedUserIds} />}
        {page === 15 && <ProfileScreen onBack={() => setPage(7)} onToggleFollow={toggleFollowUser} followedUserIds={followedUserIds} />}
        {page === 16 && <ProfileScreen onBack={() => setPage(7)} onToggleFollow={toggleFollowUser} followedUserIds={followedUserIds} />}
        {page === 17 && <ProfileScreen onBack={() => setPage(7)} onToggleFollow={toggleFollowUser} followedUserIds={followedUserIds} />}
        {page === 18 && <NotificationsEmptyScreen onBack={() => setPage(7)} />}
        {page === 19 && <NotificationsScreen onBack={() => setPage(7)} onEvent={openEvent} />}
        {page === 20 && <InviteFriendsScreen onClose={() => setPage(inviteReturnPage)} locationAddress={locationAddress} />}
        {page === 21 && <ShareScreen onClose={() => setPage(8)} />}
        {page === 22 && <SettingsScreen onBack={() => setPage(7)} darkMode={darkMode} setDarkMode={setDarkMode} language={language} setLanguage={setLanguage} />}
        {page === 23 && <PaymentQrScreen event={selectedEvent} onBack={() => setPage(8)} />}
        {page === 24 && <MessagesScreen key={authUser?.id || 'guest'} onBack={() => { setInitialMessageContactId(null); setPage(7); }} followedUserIds={followedUserIds} userId={authUser?.id} initialContactId={initialMessageContactId} />}
        {page === 25 && <ScheduleScreen onBack={() => setPage(7)} savedEvents={savedEvents} onEvent={openEvent} onToggleSaved={toggleSavedEvent} />}
        {page === 26 && <ContactsScreen onBack={() => setPage(7)} followedUserIds={followedUserIds} onMessage={contactId => { setInitialMessageContactId(contactId); setPage(24); }} onFindPeople={() => openInviteFriends(26)} />}
        {onboarding && (
          <View style={[styles.bottomPanel, refreshStyles.onboardingPanel]}>
            <View pointerEvents="none" style={refreshStyles.onboardingOrb} />
            <View pointerEvents="none" style={refreshStyles.onboardingOrbSmall} />
            <Text style={styles.bottomTitle}>{page===0?'Explore Upcoming and\nNearby Events':page===1?'Web Have Modern Events\nCalendar Feature':'To Look Up More Events or\nActivities Nearby By Map'}</Text>
            <Text style={styles.bottomSub}>{"In publishing and graphic design, Lorem is\na placeholder text commonly"}</Text>
            <View style={styles.bottomNav}><Pressable onPress={()=>setPage(3)}><Text style={styles.skip}>Skip</Text></Pressable>
              <View style={styles.dots}>{[0,1,2].map(i=><View key={i} style={[styles.dot,i===page&&styles.activeDot]}/>)}</View>
              <Pressable onPress={next}><Text style={styles.next}>Next</Text></Pressable>
            </View>
          </View>
        )}
        </Animated.View>
      </View>
    </View>
    </LanguageContext.Provider>
  );
}

const styles=StyleSheet.create({
  nearbyLocationPrompt:{minHeight:70,marginBottom:16,paddingHorizontal:13,borderRadius:12,backgroundColor:'#F7F8FC',flexDirection:'row',alignItems:'center',gap:10},nearbyPromptText:{flex:1},nearbyPromptTitle:{fontSize:11,fontWeight:'700',color:'#252A34'},nearbyPromptSub:{fontSize:9,color:'#8B93A1',marginTop:4},nearbyEventsWrap:{paddingBottom:12},nearbyAddressLabel:{fontSize:9,color:'#8B93A1',marginBottom:12},nearbyGroupTitle:{fontSize:11,fontWeight:'800',color:'#394150',marginBottom:9},nearbyCardsScroll:{height:180,marginBottom:9},nearbyEventCard:{width:154,height:169,padding:7,marginRight:10,borderRadius:12,backgroundColor:'#fff',elevation:2,borderWidth:1,borderColor:'#F0F1F5'},nearbyEventImage:{height:82,borderRadius:8,alignItems:'center',justifyContent:'center',overflow:'hidden'},nearbyEventEmoji:{fontSize:37},nearbyEventDistance:{position:'absolute',left:5,bottom:5,paddingHorizontal:5,height:17,borderRadius:9,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',gap:2},nearbyEventDistanceText:{fontSize:7,fontWeight:'700',color:'#6071F4'},nearbyEventTitle:{fontSize:9,fontWeight:'800',color:'#252A34',marginTop:7},nearbyEventMeta:{fontSize:7,color:'#737B8C',marginTop:4},nearbyEventDate:{fontSize:7,color:'#6071F4',marginTop:4},fartherGroupTitle:{marginTop:8},nearbyDisclaimer:{fontSize:8,color:'#9AA2AF',lineHeight:12,marginBottom:10},
  invitePage:{flex:1,width:'100%',backgroundColor:'#fff'},invitePageHeader:{height:84,paddingHorizontal:18,paddingTop:20,flexDirection:'row',alignItems:'center',gap:12,borderBottomWidth:1,borderBottomColor:'#F0F1F5'},inviteBackButton:{width:36,height:36,borderRadius:18,backgroundColor:'#F7F8FC',alignItems:'center',justifyContent:'center'},inviteHeaderText:{flex:1},invitePageTitle:{fontSize:18,fontWeight:'800',color:'#252A34'},invitePageSubtitle:{fontSize:10,color:'#8B93A1',marginTop:4},inviteSearchBar:{height:42,marginHorizontal:18,marginTop:14,marginBottom:8,paddingHorizontal:12,borderRadius:10,backgroundColor:'#F7F8FC',flexDirection:'row',alignItems:'center',gap:8},inviteSearchInput:{flex:1,height:'100%',padding:0,fontSize:11,color:'#252A34'},invitePageList:{flex:1,paddingHorizontal:18},inviteLocationBanner:{height:38,marginTop:5,marginBottom:16,paddingHorizontal:11,borderRadius:9,backgroundColor:'#EEF2FF',flexDirection:'row',alignItems:'center',gap:7},inviteLocationText:{flex:1,fontSize:10,fontWeight:'700',color:'#5961D9'},inviteSectionHeading:{minHeight:45,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},inviteSectionTitle:{fontSize:13,fontWeight:'800',color:'#252A34'},inviteSectionSub:{fontSize:9,color:'#8B93A1',marginTop:3},inviteSectionCount:{minWidth:24,height:24,paddingHorizontal:6,borderRadius:12,backgroundColor:'#F1F2F8',textAlign:'center',textAlignVertical:'center',fontSize:10,fontWeight:'700',color:'#737B8C'},invitePersonRow:{minHeight:62,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:'#F2F3F6',gap:10},inviteAvatar:{width:38,height:38,borderRadius:19,alignItems:'center',justifyContent:'center'},inviteAvatarText:{fontSize:14,fontWeight:'800',color:'#fff'},invitePersonDetails:{flex:1},invitePersonName:{fontSize:11,fontWeight:'700',color:'#252A34'},invitePersonLocation:{fontSize:9,color:'#8B93A1',marginTop:4},personInviteButton:{minWidth:62,height:28,paddingHorizontal:9,borderRadius:14,backgroundColor:'#6071F4',alignItems:'center',justifyContent:'center'},personInvitedButton:{backgroundColor:'#EEF0F4'},personInviteButtonText:{fontSize:9,fontWeight:'700',color:'#fff'},inviteStrangersHeading:{marginTop:14},inviteNoResults:{paddingVertical:28,textAlign:'center',fontSize:11,color:'#8B93A1'},inviteSelectionFooter:{minHeight:58,paddingHorizontal:18,borderTopWidth:1,borderTopColor:'#F0F1F5',flexDirection:'row',alignItems:'center',justifyContent:'space-between'},inviteSelectionText:{fontSize:11,fontWeight:'700',color:'#5961D9'},inviteSendButton:{height:36,paddingHorizontal:16,borderRadius:18,backgroundColor:'#6071F4',flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},inviteSendButtonText:{fontSize:10,fontWeight:'800',color:'#fff'},
  mainCategoryPill:{height:28,paddingHorizontal:13,borderRadius:14,flexDirection:'row',alignItems:'center',gap:4},mapAddressInput:{flex:1,height:'100%',padding:0,color:'#252A34',fontSize:12},mapCategoryPill:{height:32,paddingHorizontal:14,borderRadius:16,justifyContent:'center',elevation:3},mapPillTextInactive:{color:'#606978'},mapInfoCard:{position:'absolute',left:16,right:16,bottom:22,minHeight:76,borderRadius:14,backgroundColor:'#fff',padding:12,flexDirection:'row',alignItems:'center',elevation:5},mapInfoText:{flex:1,paddingRight:8},mapInfoTitle:{fontSize:12,fontWeight:'800',color:'#252A34'},mapInfoSubtitle:{fontSize:9,color:'#7D8795',marginTop:5,lineHeight:13},mapInfoActions:{alignItems:'flex-end',gap:6},currentLocationButton:{minHeight:32,paddingHorizontal:9,borderRadius:8,borderWidth:1,borderColor:'#E2E6FF',flexDirection:'row',alignItems:'center',justifyContent:'center',gap:5},currentLocationButtonText:{fontSize:8,color:'#6071F4',fontWeight:'800'},openMapsButton:{minHeight:34,paddingHorizontal:12,borderRadius:8,backgroundColor:'#6071F4',alignItems:'center',justifyContent:'center'},openMapsButtonText:{fontSize:9,color:'#fff',fontWeight:'800'},clearLocationButton:{paddingHorizontal:6,paddingVertical:4},clearLocationText:{fontSize:9,color:'#737B8C',fontWeight:'700'},
  tabContent:{flex:1,paddingHorizontal:22},tabContentInner:{paddingBottom:20},tabScreenHeader:{paddingTop:27,paddingBottom:21},tabScreenTitle:{fontSize:23,fontWeight:'800',color:'#252A34'},tabScreenSubtitle:{fontSize:12,color:'#8B93A1',marginTop:5},currentCalendar:{backgroundColor:'#fff',borderRadius:18,padding:14,borderWidth:1,borderColor:'#EEF0F4'},currentMonthRow:{height:42,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},monthArrow:{width:34,height:34,borderRadius:17,alignItems:'center',justifyContent:'center',backgroundColor:'#F7F8FC'},currentMonthTitle:{fontSize:15,fontWeight:'800',color:'#252A34'},currentWeekRow:{flexDirection:'row',marginTop:9,marginBottom:5},currentWeekday:{width:'14.285%',textAlign:'center',fontSize:10,fontWeight:'700',color:'#8B93A1'},currentCalendarGrid:{flexDirection:'row',flexWrap:'wrap'},currentDayCell:{width:'14.285%',height:42,alignItems:'center',justifyContent:'center'},currentDayNumber:{width:32,height:32,borderRadius:16,alignItems:'center',justifyContent:'center'},currentDayText:{fontSize:12,color:'#374151'},currentDaySelected:{backgroundColor:'#6071F4'},currentDayTextSelected:{color:'#fff',fontWeight:'800'},currentDayToday:{borderWidth:1,borderColor:'#6071F4'},eventDayDot:{position:'absolute',bottom:1,width:4,height:4,borderRadius:2,backgroundColor:'#FF9B5F'},eventDayDotSelected:{backgroundColor:'#fff'},selectedDayHeading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:25,marginBottom:10},tabSectionTitle:{fontSize:15,fontWeight:'800',color:'#252A34'},todayLink:{fontSize:12,fontWeight:'700',color:'#6071F4'},tabEventRow:{minHeight:70,backgroundColor:'#fff',borderRadius:12,marginBottom:9,paddingHorizontal:12,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:'#F0F1F5'},tabEventEmoji:{width:46,height:46,borderRadius:12,alignItems:'center',justifyContent:'center'},tabEventEmojiText:{fontSize:25},tabEventInfo:{flex:1,marginLeft:12},tabEventTitle:{fontSize:12,fontWeight:'700',color:'#252A34'},tabEventMeta:{fontSize:10,color:'#8B93A1',marginTop:5},emptyTabMessage:{fontSize:12,color:'#8B93A1',textAlign:'center',paddingVertical:24},savedEventRow:{minHeight:72,backgroundColor:'#fff',borderRadius:12,marginBottom:10,paddingHorizontal:10,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:'#F0F1F5'},savedEventMain:{flex:1,flexDirection:'row',alignItems:'center'},savedEventButton:{width:42,height:42,alignItems:'center',justifyContent:'center'},emptySavedCard:{alignItems:'center',justifyContent:'center',paddingVertical:50,paddingHorizontal:20,backgroundColor:'#F8F9FC',borderRadius:16,marginTop:10},emptySavedTitle:{fontSize:15,fontWeight:'800',color:'#252A34',marginTop:14},bookmarkButton:{position:'absolute',right:7,top:7,width:28,height:28,borderRadius:14,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},navItem:{minWidth:58,alignItems:'center',justifyContent:'center',paddingVertical:5},navText:{fontSize:7,color:'#9AA2AF',marginTop:3},
  drawerOverlay:{...StyleSheet.absoluteFillObject,flexDirection:'row',zIndex:20,backgroundColor:'rgba(15,23,42,0.28)'},drawerPanel:{width:'72%',height:'100%',backgroundColor:'#fff'},drawerBackdrop:{flex:1},
  app:{flex:1,backgroundColor:'#eef1f7',alignItems:'center',justifyContent:'center'},canvas:{width:Math.min(width,430),height:Math.min(height,932),backgroundColor:'#fff',overflow:'hidden'},screenTransition:{flex:1,width:'100%'},screenLabel:{position:'absolute',top:14,left:0,right:0,textAlign:'center',color:'#AAB4C8',fontSize:16,zIndex:5},phoneFrame:{height:height*0.61,marginTop:15,overflow:'hidden'},phoneContent:{flex:1,alignItems:'center'},onboardingScroll:{flex:1},onboardingScrollContent:{alignItems:'center',paddingBottom:20},headerCard:{width:'86%',height:430,marginTop:18,borderRadius:22,backgroundColor:'#fff',elevation:5,shadowColor:'#6574FF',shadowOpacity:.12,shadowRadius:16,overflow:'hidden'},statusRow:{height:35,backgroundColor:'#fff',paddingHorizontal:22,paddingTop:10,flexDirection:'row',justifyContent:'space-between'},fakeTime:{fontSize:12,fontWeight:'700',color:'#111'},fakeStatus:{fontSize:10,color:'#111'},profileRow:{height:78,backgroundColor:'#5961FF',borderTopLeftRadius:17,borderTopRightRadius:17,flexDirection:'row',alignItems:'center',paddingHorizontal:14},menuBtn:{width:30,height:43,backgroundColor:'#656EFF',borderRadius:9,alignItems:'center',justifyContent:'center'},location:{flex:1,marginLeft:10},locationSmall:{color:'#DDE0FF',fontSize:8},locationBig:{color:'#fff',fontSize:10,fontWeight:'700'},profileBtn:{width:34,height:34,borderRadius:17,backgroundColor:'#fff',padding:4},profileInner:{flex:1,borderRadius:15,backgroundColor:'#6973FF',alignItems:'center',justifyContent:'center'},searchRow:{height:44,backgroundColor:'#5961FF',flexDirection:'row',alignItems:'center',paddingHorizontal:14},searchBox:{flex:1,height:29,backgroundColor:'#fff',borderRadius:16,flexDirection:'row',alignItems:'center',paddingHorizontal:10},searchText:{fontSize:9,color:'#B1B6C7',marginLeft:7},filterBtn:{width:29,height:29,backgroundColor:'#6D75FF',borderRadius:15,marginLeft:8,alignItems:'center',justifyContent:'center'},pills:{height:44,backgroundColor:'#5961FF',flexDirection:'row',paddingHorizontal:14,gap:7},pillOrange:{height:25,width:58,backgroundColor:'#FF9B5F',borderRadius:14,flexDirection:'row',justifyContent:'center',alignItems:'center',gap:3},pillRed:{height:25,width:58,backgroundColor:'#FF6E72',borderRadius:14,justifyContent:'center',alignItems:'center'},pillGreen:{height:25,width:58,backgroundColor:'#29CDB3',borderRadius:14,justifyContent:'center',alignItems:'center'},pillText:{color:'#fff',fontSize:8,fontWeight:'700'},sectionTitleRow:{height:45,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:14},sectionTitle:{fontSize:10,fontWeight:'700',color:'#20242E'},seeAll:{fontSize:8,color:'#6A78FF'},cardsRow:{flexDirection:'row',gap:10,paddingHorizontal:14},eventCard:{width:145,height:205,borderRadius:12,overflow:'hidden',padding:7},eventCardCompact:{width:145},eventImage:{height:112,borderRadius:8,backgroundColor:'#FFB7A4',alignItems:'center',justifyContent:'center'},eventEmoji:{fontSize:58},eventTitle:{fontSize:9,fontWeight:'700',marginTop:7,color:'#252B38'},attendees:{flexDirection:'row',alignItems:'center',marginTop:6},avatar:{width:16,height:16,borderRadius:8,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',overflow:'hidden'},attendeeText:{fontSize:7,color:'#5961D9'},bottomPanel:{position:'absolute',left:0,right:0,bottom:0,height:height*0.31,backgroundColor:'#5B63F6',borderTopLeftRadius:0,borderTopRightRadius:0,alignItems:'center',paddingTop:31},bottomTitle:{color:'#fff',fontSize:18,lineHeight:26,textAlign:'center',fontWeight:'700'},bottomSub:{color:'#DADDFC',fontSize:11,lineHeight:17,textAlign:'center',marginTop:22,width:'78%'},bottomNav:{position:'absolute',bottom:30,left:28,right:28,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},skip:{color:'#CBD0FF',fontSize:12},next:{color:'#fff',fontSize:12,fontWeight:'700'},dots:{flexDirection:'row',gap:7},dot:{width:6,height:6,borderRadius:3,backgroundColor:'#98A0FF'},activeDot:{backgroundColor:'#fff'},calendarPhone:{width:'86%',alignSelf:'center',marginTop:18,borderRadius:18,backgroundColor:'#fff',elevation:4,shadowColor:'#000',shadowOpacity:.08,shadowRadius:12,paddingHorizontal:14},statusRowLight:{height:30,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},fakeTimeDark:{fontSize:11,fontWeight:'700',color:'#111'},fakeStatusDark:{fontSize:9,color:'#111'},calendarTop:{height:35,flexDirection:'row',alignItems:'center'},calendarTitle:{marginLeft:8,fontSize:12,fontWeight:'700'},calendarDots:{marginLeft:'auto'},monthRow:{height:38,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:12},monthText:{fontSize:11,fontWeight:'700'},weekHeader:{height:25,flexDirection:'row',justifyContent:'space-around'},weekText:{fontSize:7,color:'#3E4655',width:36,textAlign:'center'},calendarGrid:{flexDirection:'row',flexWrap:'wrap',height:175,justifyContent:'space-around'},dayCell:{width:36,height:23,alignItems:'center',justifyContent:'center',marginVertical:1},dayText:{fontSize:7,color:'#6A7080'},scheduleCard:{height:58,marginTop:2,backgroundColor:'#FF7B79',borderRadius:7,flexDirection:'row',alignItems:'center',paddingHorizontal:10,gap:8},schedulePurple:{backgroundColor:'#8FA4F5',marginTop:7},scheduleIcon:{width:30,height:30,borderRadius:15,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},scheduleLabel:{fontSize:6,color:'#FFF1D8',fontWeight:'700'},scheduleTitle:{fontSize:9,color:'#fff',fontWeight:'700'},scheduleSub:{fontSize:7,color:'#F7F7F7'},splash:{flex:1,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},logoRow:{flexDirection:'row',alignItems:'center'},logoMark:{width:43,height:43,borderRadius:22,borderWidth:8,borderColor:'#57A8FF',borderRightColor:'#77E3DD',transform:[{rotate:'-20deg'}],marginRight:7},logoCut:{position:'absolute',width:18,height:8,left:10,top:10,backgroundColor:'#fff',transform:[{rotate:'25deg'}]},logoText:{fontSize:31,fontWeight:'800',color:'#3978F5',letterSpacing:-1},logoAccent:{color:'#68DCE8'},
nextHeader:{width:'86%',height:92,marginTop:35,alignSelf:'center',backgroundColor:'#fff',borderRadius:16,elevation:4,shadowColor:'#000',shadowOpacity:.08,shadowRadius:8,padding:12},nextSearch:{height:34,borderWidth:1,borderColor:'#EEF0F4',borderRadius:16,flexDirection:'row',alignItems:'center',paddingLeft:10,gap:6},nextSearchText:{fontSize:8,color:'#9AA2AF',flex:1},nextPlus:{width:24,height:24,borderRadius:12,backgroundColor:'#626CF6',alignItems:'center',justifyContent:'center'},nextPlusText:{color:'#fff',fontSize:16},nextPills:{flexDirection:'row',gap:7,marginTop:8},nextPill:{height:26,paddingHorizontal:12,borderRadius:13,justifyContent:'center'},nextPillText:{fontSize:8,fontWeight:'700',color:'#5961F4'},mapArea:{width:'86%',height:430,alignSelf:'center',marginTop:12,borderRadius:18,backgroundColor:'#EDF3FF',overflow:'hidden'},mapPin:{position:'absolute',width:30,height:30,borderRadius:15,borderWidth:4,borderColor:'#fff',alignItems:'center',justifyContent:'center',elevation:3},mapPinText:{color:'#fff',fontSize:8,fontWeight:'800'},mapCard:{position:'absolute',left:22,bottom:48,width:150,height:42,borderRadius:7,backgroundColor:'#fff',justifyContent:'center',paddingHorizontal:10,elevation:3},mapCardTitle:{fontSize:9,fontWeight:'800',color:'#252A36'},mapCardSub:{fontSize:7,color:'#8B93A1',marginTop:3},mapPrice:{position:'absolute',right:25,bottom:40,fontSize:24,color:'#fff',fontWeight:'800',textShadowColor:'#8190EF',textShadowRadius:2},
authScreen:{flex:1,width:'100%',paddingHorizontal:32,paddingTop:70,backgroundColor:'#fff'},authScroll:{flex:1},authScrollContent:{flexGrow:1,paddingBottom:24},authLogoRow:{alignItems:'center',height:110},authLogoMark:{width:43,height:43,borderRadius:22,borderWidth:8,borderColor:'#58A8FF',borderRightColor:'#75E2DA',transform:[{rotate:'-20deg'}]},authLogoCut:{position:'absolute',width:18,height:8,left:10,top:10,backgroundColor:'#fff',transform:[{rotate:'25deg'}]},authBrand:{fontSize:25,fontWeight:'800',color:'#252A34',marginTop:8},authTitle:{fontSize:17,fontWeight:'800',textAlign:'center',marginBottom:18,color:'#252A34'},authField:{height:57,borderRadius:10,borderWidth:1,borderColor:'#EAECF0',flexDirection:'row',alignItems:'center',paddingHorizontal:16,gap:12,marginBottom:14},authFieldError:{borderColor:'#FF4C55'},authPlaceholder:{flex:1,fontSize:12,color:'#A6AAB3'},authOptions:{height:38,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},rememberRow:{flexDirection:'row',alignItems:'center'},checkbox:{width:14,height:14,borderRadius:7,backgroundColor:'#6071F4',alignItems:'center',justifyContent:'center',marginRight:7},checkText:{color:'#fff',fontSize:9},optionText:{fontSize:9,color:'#697184'},authButton:{height:58,marginTop:15,borderRadius:10,backgroundColor:'#6071F4',flexDirection:'row',alignItems:'center',justifyContent:'center'},authButtonText:{color:'#fff',fontSize:12,fontWeight:'800'},authArrow:{position:'absolute',right:18,width:28,height:28,borderRadius:14,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},orText:{textAlign:'center',fontSize:10,color:'#9DA3AF',marginVertical:18},socialButton:{height:58,borderRadius:10,backgroundColor:'#F7F7F8',marginBottom:13,flexDirection:'row',alignItems:'center',paddingHorizontal:18},googleIcon:{fontSize:19,fontWeight:'800',color:'#4285F4',marginRight:15},facebookIcon:{fontSize:23,fontWeight:'900',color:'#1877F2',width:20,marginRight:14,textAlign:'center'},socialText:{fontSize:11,color:'#303442'},authFooter:{textAlign:'center',fontSize:10,color:'#6B7280',marginTop:10},signLink:{color:'#6071F4',fontWeight:'700'},signTop:{height:55,flexDirection:'row',alignItems:'center',marginBottom:18},signTopTitle:{fontSize:16,fontWeight:'800',marginLeft:10,color:'#252A34'},signupField:{marginTop:48},
verifyScreen:{flex:1,width:'100%',paddingHorizontal:32,paddingTop:42,backgroundColor:'#fff'},verifyTitle:{fontSize:18,fontWeight:'800',color:'#252A34',marginTop:8,marginBottom:12},verifySub:{fontSize:11,lineHeight:16,color:'#737B8C'},codeRow:{flexDirection:'row',justifyContent:'space-between',marginTop:22,marginBottom:4},codeInput:{width:60,height:58,borderRadius:9,borderWidth:1,borderColor:'#EEF0F4',backgroundColor:'#fff',textAlign:'center',fontSize:16,fontWeight:'700',color:'#252A34'},codeInputFilled:{borderColor:'#E0E3E8',backgroundColor:'#F9FAFB'},resendText:{textAlign:'center',fontSize:10,color:'#697184',marginTop:18},resendTime:{color:'#6071F4'},resetField:{marginTop:28,marginBottom:0},resetInput:{flex:1,fontSize:12,color:'#697184'},
drawerScreen:{flex:1,width:'72%',backgroundColor:'#fff',paddingTop:42,paddingHorizontal:20,elevation:8,shadowColor:'#000',shadowOpacity:.12,shadowRadius:10},drawerProfile:{height:75,alignItems:'flex-start'},drawerAvatar:{width:45,height:45,borderRadius:23,backgroundColor:'#4A5568',alignItems:'center',justifyContent:'center'},drawerAvatarText:{color:'#fff',fontSize:20,fontWeight:'800'},drawerName:{fontSize:12,fontWeight:'800',marginTop:-32,marginLeft:58},drawerItem:{height:48,flexDirection:'row',alignItems:'center',gap:13},drawerItemText:{fontSize:11,color:'#535B69'},drawerUpgrade:{position:'absolute',bottom:42,left:20,height:38,width:140,borderRadius:19,backgroundColor:'#DFFFF5',alignItems:'center',justifyContent:'center'},upgradeText:{color:'#29CDB3',fontSize:11,fontWeight:'800'},
mainHome:{flex:1,width:'100%',backgroundColor:'#fff'},mainHeader:{height:90,backgroundColor:'#5961FF',flexDirection:'row',alignItems:'center',paddingHorizontal:22,paddingTop:18,borderBottomLeftRadius:18,borderBottomRightRadius:18},mainMenu:{width:32,height:32,borderRadius:8,backgroundColor:'#6973FF',alignItems:'center',justifyContent:'center'},mainLocation:{flex:1,marginLeft:12},mainSearch:{height:48,marginHorizontal:22,marginTop:-15,borderRadius:12,backgroundColor:'#fff',elevation:5,flexDirection:'row',alignItems:'center',paddingHorizontal:12,gap:8},filterBtnSmall:{width:26,height:26,borderRadius:13,backgroundColor:'#6071F4',alignItems:'center',justifyContent:'center',marginLeft:'auto'},mainPills:{height:50,flexDirection:'row',gap:8,paddingHorizontal:22,alignItems:'center'},mainPillPurple:{height:28,paddingHorizontal:13,borderRadius:14,backgroundColor:'#8E68F6',flexDirection:'row',alignItems:'center',gap:4},mainPillOrange:{height:28,paddingHorizontal:13,borderRadius:14,backgroundColor:'#FF9B5F',justifyContent:'center'},mainPillGreen:{height:28,paddingHorizontal:13,borderRadius:14,backgroundColor:'#29CDB3',justifyContent:'center'},mainPillText:{color:'#fff',fontSize:8,fontWeight:'700'},mainScroll:{flex:1,paddingHorizontal:22},mainSectionRow:{height:42,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},mainSectionTitle:{fontSize:13,fontWeight:'800',color:'#252A34'},mainCards:{height:205},mainEventCard:{width:150,height:195,borderRadius:12,backgroundColor:'#fff',marginRight:12,elevation:3,padding:7},mainEventImage:{height:115,borderRadius:9,alignItems:'center',justifyContent:'center'},mainEventEmoji:{fontSize:54},dateBadge:{position:'absolute',left:7,top:7,width:30,height:34,borderRadius:7,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},dateNum:{fontSize:10,fontWeight:'800',color:'#6071F4'},dateMonth:{fontSize:6,fontWeight:'700',color:'#6071F4'},mainEventTitle:{fontSize:9,fontWeight:'800',marginTop:8},mainEventMeta:{fontSize:7,color:'#6071F4',marginTop:7},inviteCard:{height:70,borderRadius:10,backgroundColor:'#EEF2FF',marginTop:10,justifyContent:'center',paddingHorizontal:18},inviteTitle:{fontSize:10,fontWeight:'800'},inviteSub:{fontSize:8,color:'#6071F4',marginTop:3},inviteButton:{position:'absolute',right:15,bottom:15,height:27,width:58,borderRadius:6,backgroundColor:'#6071F4',alignItems:'center',justifyContent:'center'},inviteButtonText:{color:'#fff',fontSize:8,fontWeight:'800'},mainBottomNav:{height:58,borderTopWidth:1,borderTopColor:'#EFF1F5',flexDirection:'row',alignItems:'center',justifyContent:'space-around'},navItemActive:{alignItems:'center'},navTextActive:{fontSize:7,color:'#6071F4',marginTop:3},
detailScreen:{flex:1,width:'100%',backgroundColor:'#fff'},detailHero:{height:220,backgroundColor:'#C75A50'},detailTop:{height:70,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:22},detailTopTitle:{color:'#fff',fontSize:14,fontWeight:'800'},detailSheet:{position:'absolute',left:0,right:0,top:200,bottom:0,borderTopLeftRadius:22,borderTopRightRadius:22,backgroundColor:'#fff',paddingHorizontal:22,paddingTop:18},detailActions:{height:38,flexDirection:'row',alignItems:'center'},detailFaces:{height:30,justifyContent:'center'},detailGoing:{fontSize:9,color:'#6071F4',marginLeft:8},inviteSmall:{marginLeft:'auto',height:28,paddingHorizontal:12,borderRadius:14,backgroundColor:'#6071F4',justifyContent:'center'},inviteSmallText:{color:'#fff',fontSize:9,fontWeight:'700'},detailTitle:{fontSize:21,lineHeight:27,fontWeight:'800',color:'#252A34',marginBottom:14},detailInfoRow:{height:54,flexDirection:'row',alignItems:'center'},detailIcon:{width:38,height:38,borderRadius:19,backgroundColor:'#EEF2FF',alignItems:'center',justifyContent:'center',marginRight:10},detailInfoBold:{fontSize:10,fontWeight:'800',color:'#252A34'},detailInfoSub:{fontSize:8,color:'#9AA2AF',marginTop:4},organizerRow:{height:58,flexDirection:'row',alignItems:'center'},organizerAvatar:{width:38,height:38,borderRadius:19,backgroundColor:'#E8EEF7',alignItems:'center',justifyContent:'center'},organizerInfo:{marginLeft:10,flex:1},followButton:{height:28,paddingHorizontal:13,borderRadius:6,backgroundColor:'#EEF2FF',justifyContent:'center'},followText:{color:'#6071F4',fontSize:9,fontWeight:'700'},aboutTitle:{fontSize:12,fontWeight:'800',marginTop:8},aboutText:{fontSize:9,lineHeight:15,color:'#737B8C',marginTop:7},buyButton:{position:'absolute',left:22,right:22,bottom:24,height:55,borderRadius:10,backgroundColor:'#6071F4',alignItems:'center',justifyContent:'center'},buyText:{color:'#fff',fontSize:11,fontWeight:'800'},buyArrow:{position:'absolute',right:12,width:30,height:30,borderRadius:15,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},
mapFull:{flex:1,width:'100%',backgroundColor:'#F4F7FB',overflow:'hidden'},mapOverlayTop:{position:'absolute',left:0,right:0,top:18,height:50,flexDirection:'row',alignItems:'center',paddingHorizontal:16,gap:8},mapBackButton:{width:38,height:38,borderRadius:19,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',elevation:4},mapPillsOverlay:{position:'absolute',left:16,right:16,top:78,height:44,flexDirection:'row',gap:8},mapFullTop:{height:95,flexDirection:'row',alignItems:'center',paddingHorizontal:16,gap:10},mapTopSearch:{height:38,flex:1,borderRadius:19,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',paddingHorizontal:12,gap:6,elevation:3},mapTopSearchText:{fontSize:9,color:'#A0A6B1',flex:1},mapLocationBtn:{width:38,height:38,borderRadius:19,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',elevation:3},mapPills:{height:44,flexDirection:'row',gap:8,paddingHorizontal:16},mapPillRed:{height:30,paddingHorizontal:14,borderRadius:15,backgroundColor:'#FF7B79',justifyContent:'center'},mapPillPurple:{height:30,paddingHorizontal:14,borderRadius:15,backgroundColor:'#A06BEA',justifyContent:'center'},mapPillGreen:{height:30,paddingHorizontal:14,borderRadius:15,backgroundColor:'#29CDB3',justifyContent:'center'},mapPillText:{color:'#fff',fontSize:8,fontWeight:'700'},largePin:{position:'absolute',width:38,height:38,borderRadius:19,borderWidth:5,borderColor:'#fff',alignItems:'center',justifyContent:'center',elevation:5},largePinText:{color:'#fff',fontSize:12},mapEventMini:{position:'absolute',left:18,right:18,bottom:85,height:68,borderRadius:12,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',padding:8,elevation:5},mapMiniImage:{width:48,height:48,borderRadius:8,backgroundColor:'#FFE6E1',alignItems:'center',justifyContent:'center',marginRight:8},mapMiniTitle:{fontSize:9,fontWeight:'800'},mapMiniSub:{fontSize:7,color:'#8B93A1',marginTop:5},mapZoom:{position:'absolute',right:18,bottom:18,width:38,height:72,borderRadius:19,backgroundColor:'#fff',alignItems:'center',justifyContent:'space-evenly',elevation:4},zoomText:{fontSize:18,color:'#6071F4'},
listScreen:{flex:1,width:'100%',backgroundColor:'#fff'},listHeader:{height:64,flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:18},listHeaderTitle:{fontSize:16,fontWeight:'800'},searchBar:{height:50,marginHorizontal:18,marginTop:4,borderRadius:12,borderWidth:1,borderColor:'#EEF0F4',flexDirection:'row',alignItems:'center',paddingHorizontal:12,gap:8},searchInput:{flex:1,fontSize:11},searchFilter:{width:30,height:30,borderRadius:15,backgroundColor:'#6071F4',alignItems:'center',justifyContent:'center'},searchResult:{height:78,marginHorizontal:18,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:'#F1F2F5'},searchThumb:{width:70,height:58,borderRadius:8,marginRight:10,alignItems:'center',justifyContent:'center'},resultDate:{fontSize:7,color:'#6071F4',fontWeight:'700'},resultTitle:{fontSize:10,fontWeight:'800',marginTop:5,color:'#252A34'},
noEventScreen:{flex:1,width:'100%',backgroundColor:'#fff'},noEventCenter:{alignItems:'center',marginTop:160,paddingHorizontal:35},calendarIllustration:{width:150,height:130,alignItems:'center',justifyContent:'center'},clockBubble:{position:'absolute',right:12,bottom:12,width:55,height:55,borderRadius:28,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',elevation:4},noEventTitle:{fontSize:16,fontWeight:'800',marginTop:12},noEventSub:{fontSize:9,color:'#8B93A1',textAlign:'center',marginTop:8,lineHeight:15},exploreButton:{height:48,width:'78%',borderRadius:8,backgroundColor:'#6071F4',marginTop:42,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:10},exploreButtonText:{color:'#fff',fontSize:10,fontWeight:'800'},
eventsScreen:{flex:1,width:'100%',backgroundColor:'#fff'},eventsHeader:{height:64,paddingHorizontal:18,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},eventsTitle:{fontSize:15,fontWeight:'800'},eventsTabs:{height:48,marginHorizontal:18,flexDirection:'row',gap:12,alignItems:'center'},activeEventTab:{height:32,paddingHorizontal:16,borderRadius:16,backgroundColor:'#EEF2FF',justifyContent:'center'},activeEventTabText:{fontSize:8,color:'#6071F4',fontWeight:'800'},eventTabText:{fontSize:8,color:'#9DA3AF'},eventsList:{flex:1,paddingHorizontal:18},eventListRow:{height:78,flexDirection:'row',alignItems:'center'},eventListThumb:{width:58,height:58,borderRadius:8,marginRight:10,alignItems:'center',justifyContent:'center'},eventListDate:{fontSize:7,color:'#6071F4'},eventListTitle:{fontSize:9,fontWeight:'800',color:'#252A34',marginTop:4},eventListPlace:{fontSize:7,color:'#8B93A1',marginTop:5},
filterOverlay:{flex:1,width:'100%',backgroundColor:'rgba(25,31,45,.45)',justifyContent:'flex-end'},filterSheet:{height:520,backgroundColor:'#fff',borderTopLeftRadius:24,borderTopRightRadius:24,paddingHorizontal:22,paddingTop:9},filterHandle:{width:40,height:4,borderRadius:2,backgroundColor:'#D9DCE3',alignSelf:'center'},filterTitle:{fontSize:14,fontWeight:'800',marginTop:12,marginBottom:12},filterLabel:{fontSize:9,fontWeight:'800',marginTop:10},categoryRow:{height:78,flexDirection:'row',justifyContent:'space-between',marginTop:6},categoryItem:{alignItems:'center'},categoryActive:{},categoryCircle:{width:44,height:44,borderRadius:22,backgroundColor:'#F1F3F7',alignItems:'center',justifyContent:'center'},categoryCircleActive:{backgroundColor:'#6071F4'},categoryName:{fontSize:7,color:'#737B8C',marginTop:5},categoryNameActive:{color:'#6071F4'},filterChoices:{height:42,flexDirection:'row',gap:8,alignItems:'center'},filterChoice:{height:30,paddingHorizontal:14,borderRadius:15,borderWidth:1,borderColor:'#EEF0F4',justifyContent:'center'},filterChoiceText:{fontSize:8,color:'#737B8C'},filterChoiceActive:{height:30,paddingHorizontal:14,borderRadius:15,backgroundColor:'#6071F4',justifyContent:'center'},filterChoiceActiveText:{fontSize:8,color:'#fff'},dateChoice:{height:38,borderRadius:8,borderWidth:1,borderColor:'#EEF0F4',flexDirection:'row',alignItems:'center',paddingHorizontal:10,gap:8},dateChoiceText:{fontSize:8,color:'#737B8C',flex:1},locationChoice:{height:38,borderRadius:8,borderWidth:1,borderColor:'#EEF0F4',flexDirection:'row',alignItems:'center',paddingHorizontal:10,marginTop:6,gap:8},locationChoiceText:{fontSize:8,color:'#737B8C',flex:1},priceText:{fontSize:9,color:'#6071F4',marginTop:8},priceTrack:{height:28,justifyContent:'center'},priceFill:{height:3,backgroundColor:'#6071F4',marginHorizontal:7},priceKnobLeft:{position:'absolute',left:4,width:16,height:16,borderRadius:8,backgroundColor:'#6071F4',borderWidth:4,borderColor:'#fff'},priceKnobRight:{position:'absolute',right:35,width:16,height:16,borderRadius:8,backgroundColor:'#6071F4',borderWidth:4,borderColor:'#fff'},filterButtons:{height:52,flexDirection:'row',gap:10},resetButton:{flex:1,borderRadius:8,borderWidth:1,borderColor:'#EEF0F4',alignItems:'center',justifyContent:'center'},resetText:{fontSize:9,color:'#737B8C'},applyButton:{flex:1,borderRadius:8,backgroundColor:'#6071F4',alignItems:'center',justifyContent:'center'},applyText:{fontSize:9,color:'#fff',fontWeight:'800'},authInput:{flex:1,fontSize:12,color:'#303442',height:40},checkboxActive:{backgroundColor:'#6071F4'},searchInputInline:{flex:1,fontSize:10,color:'#303442',height:40},
settingsScreen:{flex:1,width:'100%',backgroundColor:'#F7F8FB'},settingsScreenDark:{backgroundColor:'#171A23'},settingsHeader:{height:64,paddingHorizontal:18,flexDirection:'row',alignItems:'center',justifyContent:'space-between',backgroundColor:'#fff'},settingsHeaderDark:{backgroundColor:'#171A23'},settingsTitle:{fontSize:15,fontWeight:'800',color:'#252A34'},settingsTextDark:{color:'#F4F6FB'},settingsSubDark:{color:'#AEB4C2'},settingsSection:{fontSize:11,fontWeight:'800',color:'#252A34',marginTop:22,marginHorizontal:22,marginBottom:10},themeCard:{height:78,marginHorizontal:18,borderRadius:14,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',paddingHorizontal:14,elevation:2},settingsCardDark:{backgroundColor:'#242937'},themeIcon:{width:44,height:44,borderRadius:22,backgroundColor:'#EEF2FF',alignItems:'center',justifyContent:'center',marginRight:12},themeIconText:{fontSize:22,color:'#6071F4'},themeTitle:{fontSize:12,fontWeight:'800',color:'#252A34'},themeSub:{fontSize:8,color:'#8B93A1',marginTop:5},themeSwitch:{width:46,height:26,borderRadius:13,backgroundColor:'#DDE1EA',padding:3},themeSwitchOn:{backgroundColor:'#6071F4'},themeSwitchKnob:{width:20,height:20,borderRadius:10,backgroundColor:'#fff'},themeSwitchKnobOn:{marginLeft:20},languageCard:{marginHorizontal:18,borderRadius:14,backgroundColor:'#fff',paddingHorizontal:14,elevation:2},languageRow:{height:52,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},languageDivider:{borderBottomWidth:1,borderBottomColor:'#EFF1F5'},languageName:{fontSize:11,fontWeight:'600',color:'#303442'},languageRadio:{width:18,height:18,borderRadius:9,borderWidth:1,borderColor:'#C8CDD8',alignItems:'center',justifyContent:'center'},languageRadioActive:{borderColor:'#6071F4'},languageRadioInner:{width:10,height:10,borderRadius:5,backgroundColor:'#6071F4'},
authError:{fontSize:10,color:'#D14343',lineHeight:15,marginBottom:7},authButtonDisabled:{opacity:.65},
profileScreen:{flex:1,width:'100%',backgroundColor:'#F7F8FB'},profileContent:{paddingBottom:30},profileHeader:{height:58,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:20},profileBack:{width:34,height:34,alignItems:'flex-start',justifyContent:'center'},profileHeaderTitle:{fontSize:15,fontWeight:'800',color:'#252A34'},profileMoreButton:{width:34,height:34,alignItems:'flex-end',justifyContent:'center'},profileMore:{fontSize:18,color:'#697184'},profileMain:{alignItems:'center',paddingTop:10,paddingBottom:20,backgroundColor:'#fff',marginHorizontal:16,borderRadius:16},profilePhotoWrap:{width:92,height:92,borderRadius:46,overflow:'hidden',borderWidth:3,borderColor:'#EEF2FF'},profilePhotoImage:{width:'100%',height:'100%'},profileName:{fontSize:17,fontWeight:'800',color:'#252A34',marginTop:12},profileNameInput:{fontSize:17,fontWeight:'800',color:'#252A34',marginTop:12,textAlign:'center',borderBottomWidth:1,borderBottomColor:'#6071F4',minWidth:180},profileTagline:{fontSize:10,color:'#8B93A1',marginTop:5},profileStats:{flexDirection:'row',gap:54,marginTop:17},profileStat:{alignItems:'center'},profileStatNum:{fontSize:14,fontWeight:'800',color:'#252A34'},profileStatLabel:{fontSize:8,color:'#8B93A1',marginTop:4},editProfileButton:{height:34,minWidth:142,borderRadius:18,backgroundColor:'#6071F4',flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,marginTop:17,paddingHorizontal:16},editProfileIcon:{color:'#fff',fontSize:14},editProfileText:{color:'#fff',fontSize:10,fontWeight:'700'},profileAbout:{marginHorizontal:16,marginTop:14,padding:16,borderRadius:14,backgroundColor:'#fff'},profileSectionTitle:{fontSize:12,fontWeight:'800',color:'#252A34'},profileAboutText:{fontSize:10,lineHeight:16,color:'#737B8C',marginTop:8},profileSectionHeading:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:19},changeInterests:{fontSize:8,fontWeight:'800',color:'#6071F4'},interestsRow:{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:11},interestChip:{paddingHorizontal:11,paddingVertical:7,borderRadius:15,backgroundColor:'#EEF2FF'},interestChipPink:{backgroundColor:'#FFF0F1'},interestChipText:{fontSize:8,color:'#586175'},profileActions:{flexDirection:'row',gap:10,marginTop:16},followButtonMain:{height:34,paddingHorizontal:18,borderRadius:17,backgroundColor:'#6071F4',flexDirection:'row',alignItems:'center',gap:6},followButtonText:{fontSize:9,color:'#fff',fontWeight:'700'},messageButton:{height:34,paddingHorizontal:14,borderRadius:17,borderWidth:1,borderColor:'#DDE2F0',flexDirection:'row',alignItems:'center',gap:6},messageButtonText:{fontSize:9,color:'#6071F4',fontWeight:'700'},profileTabs:{height:48,marginTop:10,flexDirection:'row',justifyContent:'space-around',backgroundColor:'#fff'},profileTab:{flex:1,alignItems:'center',justifyContent:'center'},profileTabText:{fontSize:9,color:'#8B93A1'},profileTabTextActive:{fontWeight:'800',color:'#6071F4'},profileTabUnderline:{position:'absolute',bottom:0,height:2,width:38,backgroundColor:'#6071F4'},profileEventList:{marginHorizontal:16,marginTop:10,backgroundColor:'#fff',borderRadius:14,paddingHorizontal:12},profileEventRow:{minHeight:70,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:'#F0F1F4'},profileEventThumb:{width:48,height:48,borderRadius:10,backgroundColor:'#EEF2FF',alignItems:'center',justifyContent:'center',marginRight:10},profileEventDate:{fontSize:7,color:'#6071F4'},profileEventTitle:{fontSize:9,fontWeight:'700',color:'#252A34',marginTop:4},profileReviews:{marginHorizontal:16,marginTop:10,padding:14,borderRadius:14,backgroundColor:'#fff'},reviewRow:{flexDirection:'row',gap:9,marginBottom:16},reviewAvatar:{width:30,height:30,borderRadius:15,backgroundColor:'#EEF2FF',alignItems:'center',justifyContent:'center'},reviewNameRow:{flexDirection:'row',justifyContent:'space-between'},reviewName:{fontSize:9,fontWeight:'700'},reviewTime:{fontSize:7,color:'#8B93A1'},reviewStars:{fontSize:8,color:'#FFB648',marginTop:3},reviewText:{fontSize:8,color:'#737B8C',lineHeight:13,marginTop:3}
});
