export interface PaperImage {
  id: string;
  image_url: string;
  caption: string | null;
  section: string;
  position: number;
  display_width?: number;
}
