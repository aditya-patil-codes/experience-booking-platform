import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "./api";
import type { User } from "./types";
import { LoginValues, RegisterValues } from "./schemas";

export function useMe() {
  return useQuery({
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
    onSuccess: () => {
      qc.clear();
      qc.setQueryData(["me"], null);
    },
  })
}