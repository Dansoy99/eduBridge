"use client";
import { signOut } from "next-auth/react";
export function SignOutButton(){return <button className="soft-button" type="button" onClick={()=>signOut({redirectTo:"/"})}>Sign out</button>;}
