import { EmailIcon, FacebookMessengerIcon, InstagramIcon } from "./icons";

// Custom module names
export const SPECIAL_MODULE_NAMES = ["Welcome Call", "Last Module"];

// Header navigation
export const SECTIONS_DATA = [
  { id: "myprograms", label: "MY PROGRAMS", authenticatedOnly: true },
  { id: "shop", label: "SHOP" },
  { id: "contact", label: "CONTACT" },
];

// export const SUBSECTIONS_DATA = [
//   { id: "programs", label: "ALL PROGRAMS" },
//   { id: "myprograms", label: "MY PROGRAMS" },
//   { id: "freeprograms", label: "FREE CONTENT" },
// ];

export const MOBILE_SECTIONS_DATA = [
  // { id: "programs", label: "ALL PROGRAMS" },
  { id: "myprograms", label: "MY PROGRAMS", authenticatedOnly: true },
  // { id: "freeprograms", label: "FREE CONTENT", authenticatedOnly: true },
  { id: "shop", label: "SHOP" },
  { id: "contact", label: "CONTACT" },
];

// User notes on videopage
export const ALLOWED_CHARACTERS = 500;
export const MAX_NOTES = 20;

// Profile Management
const BASE_PROFILE_FIELDS = [
  { id: "given_name", label: "First Name", validation: { required: true } },
  { id: "family_name", label: "Last Name", validation: { required: true } },
  { id: "nickname", label: "Nickname (optional)" },
  { id: "birthday", label: "Birthday (optional)" },
  { id: "facebook", label: "Facebook (optional)" },
  { id: "instagram", label: "Instagram (optional)" },
];

export const PROFILE_MANAGEMENT_FIELDS = [
  { id: "picture", label: "Profile Picture" },
  ...BASE_PROFILE_FIELDS,
];

export const WELCOME_PAGE_FORM_FIELDS = [
  ...BASE_PROFILE_FIELDS,
  {
    id: "email",
    label: "Email",
    helperText: "The email can't be changed here; contact us if you need to update it",
    disabled: true,
  },
  {
    id: "emailConsent",
    label: "Email consent",
    helperText: "By checking this box you agree to receive occasional emails (optional)",
    type: "checkbox",
  },
];

// Contact Page Socials info

export const CONTACT_INFORMATION = [
  {
    id: "messenger",
    label: "Messenger",
    contactInfo: "https://m.me/example",
    icon: FacebookMessengerIcon,
    color: "cornflowerblue",
    thickness: "9",
  },
  {
    id: "instagram",
    label: "Instagram",
    contactInfo: "https://ig.me/m/example/",
    icon: InstagramIcon,
    color: "#dd2a7b",
    thickness: "8",
  },
  {
    id: "email",
    label: "Email",
    contactInfo: "contact@example.com",
    icon: EmailIcon,
    color: "darkgrey",
    thickness: ".5",
  },
];
