'use client';

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getFirestore, doc, getDoc, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

const db = getFirestore();

export default function EditUserFarmPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [user, setUser] = useState<any>(null);
  const [farmInfo, setFarmInfo] = useState({
    name: '',
    size: '',
    latitude: '',
    longitude: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      try {
        const docRef = doc(db, "users", params.userId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUser(data);
          setFarmInfo(data.farmInfo || { name: '', size: '', latitude: '', longitude: '' });
        } else {
          toast({ variant: "destructive", title: "User not found" });
        }
      } catch (err: any) {
        console.error("Error fetching user:", err);
        toast({ variant: "destructive", title: "Failed to fetch user", description: err.message });
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [params.userId, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFarmInfo(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const docRef = doc(db, "users", params.userId);
      await updateDoc(docRef, { farmInfo });
      toast({ title: "Farm info updated", description: "Changes saved successfully." });
    } catch (err: any) {
      console.error("Error saving farm info:", err);
      toast({ variant: "destructive", title: "Save failed", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading user...</p>;
  if (!user) return <p>User not found</p>;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={`Edit Farm for ${user.name || 'User'}`}
        description="Update the farm details for this user."
      />

      <Card>
        <CardHeader>
          <CardTitle>Farm Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Farm Name</Label>
            <Input id="name" name="name" value={farmInfo.name} onChange={handleChange} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="size">Farm Size</Label>
            <Input id="size" name="size" value={farmInfo.size} onChange={handleChange} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="latitude">Latitude</Label>
            <Input id="latitude" name="latitude" value={farmInfo.latitude} onChange={handleChange} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="longitude">Longitude</Label>
            <Input id="longitude" name="longitude" value={farmInfo.longitude} onChange={handleChange} />
          </div>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
