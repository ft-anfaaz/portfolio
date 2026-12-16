export interface SocialLinksData {
  github: string;
  instagram: string;
  linkedin: string;
  email: string;
  phone: string;
  whatsapp: string;
  website: string;
}

// Layers cut from the avatar picture so its eyes can move. Positions are in
// pixels of that picture, so they must be redone if the picture changes.
// A painted eyelid used for blinking. `columns` are x positions across the eye;
// `top`, `open` and `closed` give the y of the lid fold, the open lid edge and
// the shut lid edge at each of them.
export interface AvatarEyelidData {
  image: string;
  x: number;
  y: number;
  width: number;
  height: number;
  outer: string; // "left" or "right": the side of the outer eye corner
  columns: number[];
  top: number[];
  open: number[];
  closed: number[];
}

export interface AvatarEye {
  x: number;
  y: number;
  width: number;
  height: number;
  background: string;
  mask: string;
  iris: string;
  irisX: number;
  irisY: number;
  irisSize: number;
  lid?: AvatarEyelidData;
}

export interface AvatarEyesData {
  imageSize: number;
  eyes: AvatarEye[];
}

export interface Profile {
  name: string;
  shortName: string;
  tagline: string;
  role: string;
  specialization: string;
  location: string;
  yearsOfExperience: number;
  /** Shown on the back of the ID card. */
  workRights?: string;
  /** The kind of role you want; shown on the ID card. */
  lookingFor?: string;
  bio: string;
  avatarImage: string;
  /** The photo on the ID card. Falls back to the avatar. */
  idPhoto?: string;
  avatarEyes?: AvatarEyesData;
  avatarSvg: string;
  resumeUrl: string;
  social: SocialLinksData;
}

export interface SkillCategory {
  name: string;
  items: string[];
}

export interface Skills {
  categories: SkillCategory[];
}

export interface Experience {
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  logo: string;
}

export type ProjectArtKind = "fusion" | "forecast" | "parking";

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  stack: string[];
  role: string;
  year: string;
  link: string;
  image: string;
  highlight: boolean;
  art?: ProjectArtKind;
}

export interface Education {
  institution: string;
  degree: string;
  /** A shorter line for the ID card. */
  idLabel?: string;
  period: string;
  location: string;
  detail: string;
  logo: string;
}

export interface Service {
  title: string;
  description: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  image: string;
  link: string;
  /** True when the certificate is light writing on a dark background. */
  darkPaper?: boolean;
  /** A photo to leave out of the see-through view: left, top, right, bottom, in % of the card. */
  hidePhoto?: [number, number, number, number];
}

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatarColor: string;
}

export interface PortfolioData {
  profile: Profile;
  skills: Skills;
  experience: Experience[];
  services: Service[];
  projects: Project[];
  education: Education[];
  certifications: Certification[];
  testimonials: Testimonial[];
}
