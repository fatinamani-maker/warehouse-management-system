import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2 } from "lucide-react";
import { useEffect, useState } from "react";

const SelectTenant = () => {
    const { getUserTenants, selectTenant, currentUser } = useAuth();
    const navigate = useNavigate();
    const [tenants, setTenants] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch tenants when component mounts
        const fetchTenants = async () => {
            setLoading(true);
            try {
                const data = await getUserTenants();
                setTenants(data || []);

                // Auto-redirect if only one tenant
                if (data && data.length === 1) {
                    selectTenant(data[0].id);
                    navigate("/select-warehouse");
                }
            } catch (err) {
                console.error("Failed to fetch tenants:", err);
                setTenants([]);
            } finally {
                setLoading(false);
            }
        };

        fetchTenants();
    }, [getUserTenants, selectTenant, navigate]);

    const handleSelect = (tenantId) => {
        selectTenant(tenantId);
        navigate("/select-warehouse");
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/50">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="text-center">
                    <Building2 className="mx-auto h-8 w-8 text-primary mb-2" />
                    <CardTitle>Select Tenant</CardTitle>
                    <CardDescription>
                        Welcome, {currentUser?.email}. Choose your organization.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                    {loading ? (
                        <div className="text-center text-muted-foreground">Loading tenants...</div>
                    ) : tenants.length === 0 ? (
                        <div className="text-center text-muted-foreground">No tenants available</div>
                    ) : (
                        tenants.map((t) => (
                            <Button
                                key={t.id}
                                variant="outline"
                                className="w-full justify-start gap-3 h-12"
                                onClick={() => handleSelect(t.id)}
                            >
                                <Building2 className="h-4 w-4 text-muted-foreground" />
                                <div className="text-left">
                                    <div className="font-medium">{t.name}</div>
                                    <div className="text-xs text-muted-foreground">{t.id}</div>
                                </div>
                            </Button>
                        ))
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default SelectTenant;
