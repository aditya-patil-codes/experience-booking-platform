import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "./api";
import type { User } from "./types";
import { LoginValues, RegisterValues } from "./schemas";
import { clearRecent } from "./recent";
import { useHydrated } from "./useHydrated";

export function useMe() {
  const hydrated = useHydrated();
  const me = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      try {
        const res = await api<{ user: User }>("/auth/me");
        return res.user;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }
    },
    retry: false,
  });

  // The server always renders "pending", because it does not know the user. React wakes the
  // page up in pieces, so the navbar can finish loading "me" before a later piece starts.
  // That piece must still say "pending" in its first render, or it will not match the HTML.
  return {
    data: hydrated ? me.data : undefined,
    isPending: !hydrated || me.isPending,
  };
}

export function useLogin(){
  const qc = useQueryClient() ; 
  return useMutation({
    mutationFn: (values: LoginValues) => api<{user :User}> ("/auth/login" , {method: "POST" , body:values}),
    onSuccess:(data)=>qc.setQueryData(["me"],data.user)
  })
}

export function useRegister(){
  const qc = useQueryClient() ; 
  return useMutation({
    mutationFn: async (values : RegisterValues) =>{
      await api("/auth/register" , {method:"POST" , body:values})
      return api<{user:User}> ("/auth/login",{
        method: "POST" , 
        body : {email: values.email , password : values.password}
      })
    } , 
    onSuccess: (data) => qc.setQueryData(["me"], data.user)
  })
}


export function useLogout(){
  const qc = useQueryClient() ; 
  return useMutation({
    mutationFn : () => api("/auth/logout" , {method : "POST"}) , 
    onSuccess: async () => {
      // Stop a running "who am I" request from putting the old user back.
      await qc.cancelQueries({ queryKey: ["me"] });
      // Change "me" in place, never remove it: the navbar is watching this exact entry.
      qc.setQueryData(["me"], null);
      // Everything else belonged to the previous user, so delete it.
      qc.removeQueries({ predicate: (query) => query.queryKey[0] !== "me" });
      clearRecent();
    },
  })
}