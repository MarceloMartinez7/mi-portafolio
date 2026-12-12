import {createContext,useContext} from 'react';
const Context=createContext({user:null,role:null,loading:false});
export function AuthProvider({children}){return <Context.Provider value={{user:null,role:null,loading:false}}>{children}</Context.Provider>}
export function useAuth(){return useContext(Context)}
