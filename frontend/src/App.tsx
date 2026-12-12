import {
    Routes,
    Route,
    Navigate
} from "react-router";
import LoginPage from "./features/auth/LoginPage";
import ProtectedRoute from "./features/auth/ProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";
import DashboardPage from "./features/dashboard/DashboardPage";
import InvitationsPage from "./features/invitations/InvitationsPage";
import PublicInvitationPage from "./features/rsvp/pages/PublicInvitationPage";
import WeddingSettingsPage from "./features/wedding/WeddingSettingsPage";
import ConfirmationsPage from "./features/rsvp/ConfirmationsPage";

function App() {
    return (
        <Routes>
            <Route
                path="/"
                element={
                    <Navigate
                        to="/admin"
                        replace
                    />
                }
            />

            <Route
                path="/admin/login"
                element={<LoginPage />}
            />

            <Route
                path="/invitacion/:token"
                element={<PublicInvitationPage />}
            />

            <Route element={<ProtectedRoute />}>

                <Route
                    path="/admin"
                    element={<AdminLayout />}
                >

                    <Route
                        index
                        element={
                            <Navigate
                                to="/admin/dashboard"
                                replace
                            />
                        }
                    />

                    <Route
                        path="dashboard"
                        element={<DashboardPage />}
                    />

                    <Route 
                        path="invitations"
                        element={<InvitationsPage />}
                    />

                    <Route
                        path="confirmations"
                        element={<ConfirmationsPage />}
                    />

                    <Route
                        path="wedding-settings"
                        element={<WeddingSettingsPage />}
                    />

                </Route>

            </Route>

            <Route
                path="*"
                element={
                    <Navigate
                        to="/admin"
                        replace
                    />
                }
            />

        </Routes>
    );
}

export default App;