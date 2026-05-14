'use client'
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

const Dashboard = () => {
    const router = useRouter();
    const logout = async () => {
        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    router.push("/login"); // redirect to login page
                },
            },
        });
    }
    return (
        <>
            <Button onClick={logout}>Logout</Button>
        </>
    )
}
export default Dashboard;