export interface DriverProfile {
  profileID: number;
  user_id?: number;
  firstName: string;
  lastName: string;
  teamName: string;
  emailAddress?: string;
  email?: string;
  carType: string;
  imageName?: string | null;
}