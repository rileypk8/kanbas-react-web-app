import * as client from "./client";
import { useDispatch } from "react-redux";
import { setCurrentUser } from "./reducer";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Profile() {
    const [profile, setProfile] = useState<any>({});
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const fetchProfile = async () => {
        try {
            const account = await client.profile();
            // Format dob for date input (needs YYYY-MM-DD)
            if (account.dob) {
                account.dob = account.dob.substring(0, 10);
            }
            setProfile(account);
        } catch (err: any) {
            navigate("/Kanbas/Account/Signin");
        }
    };
    const signout = async () => {
        await client.signout();
        dispatch(setCurrentUser(null));
        navigate("/Kanbas/Account/Signin");
    };
    const saveProfile = async () => {
        console.log('[PROFILE] Saving:', profile);
        const result = await client.updateProfile(profile);
        console.log('[PROFILE] Save result:', result);
        // Update Redux store with new profile data
        dispatch(setCurrentUser(profile));
    };
    useEffect(() => { fetchProfile(); }, []);
    return (
        <div className="wd-profile-screen container">
          <div className="row">
            <div className="col-md-4">
              <h1>Profile</h1>
              {profile && (
                <div>
                  <div className="mb-3">
                    <label className="form-label">Username</label>
                    <input className="form-control" value={profile.username || ""} readOnly />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">First Name</label>
                    <input className="form-control" value={profile.firstName || ""}
                      onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Last Name</label>
                    <input className="form-control" value={profile.lastName || ""}
                      onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input className="form-control" type="email" value={profile.email || ""}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Date of Birth</label>
                    <input className="form-control" type="date" value={profile.dob || ""}
                      onChange={(e) => setProfile({ ...profile, dob: e.target.value })} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Role</label>
                    {profile.role === "FACULTY" || profile.role === "ADMIN" ? (
                      <select className="form-control" value={profile.role}
                        onChange={(e) => setProfile({ ...profile, role: e.target.value })}>
                        <option value="FACULTY">Faculty</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    ) : (
                      <div className="form-control-plaintext">{profile.role}</div>
                    )}
                  </div>
                  <button onClick={saveProfile} className="btn btn-primary w-100 mb-2">
                    Save
                  </button>
                  <button onClick={signout} className="btn btn-danger w-100">
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
    );
}
