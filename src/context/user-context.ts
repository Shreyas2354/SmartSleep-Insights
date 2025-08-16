
import { createContext, Dispatch, SetStateAction } from "react";

type User = {
  name: string | null;
  email: string | null;
} | null;

type UserContextType = {
  user: User;
  setUser: Dispatch<SetStateAction<User>>;
};

export const UserContext = createContext<UserContextType>({
  user: null,
  setUser: () => {},
});
