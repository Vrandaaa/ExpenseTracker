import { useContext, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    FaBars,
    FaEdit,
    FaHome,
    FaWallet,
    FaMoneyBillWave,
    FaSignOutAlt,
} from "react-icons/fa";
import { toast } from "react-toastify";

import "./NavBar.css";
import { AuthContext } from "../Context/AuthContext";

const NavBar = () => {
    const navigate = useNavigate();

    // False = Expanded, True = Collapsed
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [profileImage, setProfileImage] = useState(null);
    const [loggingOut, setLoggingOut] = useState(false);

    const { logout, user } = useContext(AuthContext);

    function handleImageChange(e) {
        const file = e.target.files[0];

        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setProfileImage(imageUrl);
        }
    }

    function handleNavigation() {
        if (window.innerWidth <= 768) {
            setIsCollapsed(false);
        }
    }

    async function handleLogout() {
        try {
            setLoggingOut(true);

            const result = await logout();

            if (result.success) {
                toast.success("Logged out successfully!");

                setTimeout(() => {
                    navigate("/");
                }, 800);
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error("Something went wrong while logging out.");
        } finally {
            setLoggingOut(false);
        }
    }

    return (
        <aside className={isCollapsed ? "NavbarContainer collapsed" : "NavbarContainer"}>
            {/* Hamburger Toggle */}
            <button
                className="menuButton"
                onClick={() => setIsCollapsed(prev => !prev)}
                type="button"
                aria-label="Toggle navigation"
            >
                <FaBars />
                
            </button>

            {/* Profile Section */}
            <div className="profileSection">
                <div className="profileImg">
                    <img
                        src={
                            profileImage ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                user?.name || "User"
                            )}&background=A8C5DA&color=2F3A45`
                        }
                        alt="Profile"
                    />

                    <input
                        type="file"
                        id="profileInput"
                        hidden
                        accept="image/*"
                        onChange={handleImageChange}
                    />

                    <label
                        htmlFor="profileInput"
                        className="editButton"
                    >
                        <FaEdit />
                    </label>
                </div>

                <div className="Name">
                    {user?.name || "User"}
                </div>
            </div>

            {/* Navigation Links */}
            <nav className="links">
                <ul>
                    <li>
                        <NavLink to="/home" onClick={handleNavigation}>
                            <FaHome className="navIcon" />
                            <span>Home</span>
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/income" onClick={handleNavigation}>
                            <FaWallet className="navIcon" />
                            <span>Income</span>
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/expense" onClick={handleNavigation}>
                            <FaMoneyBillWave className="navIcon" />
                            <span>Expense</span>
                        </NavLink>
                    </li>
                </ul>
            </nav>

            {/* Logout Button */}
            <div className="logout">
                <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    type="button"
                >
                    <FaSignOutAlt />
                    <span>
                        {loggingOut ? "Logging out..." : "Logout"}
                    </span>
                </button>
            </div>
        </aside>
    );
};

export default NavBar;