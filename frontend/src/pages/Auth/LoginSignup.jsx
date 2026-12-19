import { useState, useContext, useEffect } from 'react';
import './Auth.css'
import bill from '../../assets/bill.jpg'
import money from '../../assets/money.jpg'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { useNavigate } from 'react-router-dom'
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { AuthContext } from '../../Context/AuthContext';


const LoginSignup = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { login, signup, verifyEmail, resendOTP } = useContext(AuthContext);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false); //Decides whether to show signup or OTP screen
  const [showVerification, setShowVerification] = useState(false); //Decides whether to show signup or OTP screen
  const [otp, setOtp] = useState(""); //Stores the code entered by the user
  const [isResending, setIsResending] = useState(false); //Prevents repeated resend requests
  const [resendTimer, setResendTimer] = useState(60);

  useEffect(() => {
    if (!showVerification || resendTimer <= 0) return;

    const timer = setTimeout(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [showVerification, resendTimer]);


  //checking if the entered email is in correct format or not
  const validateEmail = (value) => {
    const regex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
    const result = regex.test(value);
    return result;
  };

  //password must contain 8 charaters and captial,small,digits and special combination
  function validatePassword(val) {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    return passwordRegex.test(val);
  }

  //passwords and emial should not be empty, then calling the validateEmail and validatePassword functions to check.
  function validateForm() {
    if (!email) {
      toast.error("please enter email.")
      return false;
    }
    if (!validateEmail(email)) {
      toast.error("enter a valid email.");
      return false;
    }
    if (!password) {
      toast.error("please enter password.")
      return false;
    }
    if (!isLogin && !validatePassword(password)) {
      toast.error("Password must be 8+ characters with uppercase, lowercase, number, and special character.");
      return false;
    }

    return true;

  }

  //function for login dealing with password and email only.
  async function loginHandler(e) {
    e.preventDefault();// preventing the default behaviour of submit button
    if (isLoggingIn) {
      return;
    }
    const isValid = validateForm();
    if (!isValid) {
      return;
    }
    setIsLoggingIn(true);
    //if is valid is true navigate to home page with a toast message saying "Login Successfull".
    try {
      const obj = {
        email: email,
        password: password,
      }
      const result = await login(obj);// calling the login function in AuthContext and change isLogged in value to true
      if (result.success) {
        // toast.success("Login Successfull!")
        setTimeout(() => {
          navigate("/home");
        }, 1000);
      }
      else {
        toast.error(result.message);
      }
    } catch (error) {
      // console.log("Login error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function signupHandler(e) {
    e.preventDefault();//prevent default behaviour of submit button
    if (isLoggingIn) {
      return;
    }
    if (!name.trim()) {//remove extra white spaces from name 
      toast.error("Please enter name");//if name empty send toast of error
      return;
    }
    if (password !== confirmPassword) {//checking if both password and confirmed password are same or not
      toast.error("Password do not match.")
      return;
    }
    const isValid = validateForm();
    if (!isValid) {
      return;
    }
    setIsLoggingIn(true);
    try {
      const obj = {
        email: email,
        password: password,
        name: name,
      }
      const result = await signup(obj);
      if (result.success) {
        if (result.data.emailSent) {
          toast.success("Verification code sent to your email!");
        } else {
          toast.error(result.data.message);
        }

        setOtp("");
        setResendTimer(60);
        setShowVerification(true);
      }
      else {
        toast.error(result.message);
      }
    } catch (error) {
      // console.log("Signup error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function verifyOTPHandler(e) {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    if (isVerifying) return;

    setIsVerifying(true);

    try {
      const result = await verifyEmail({
        email,
        otp
      });

      if (result.success) {
        toast.success("Email verified successfully!");

        setShowVerification(false);
        setIsLogin(true);
        setPassword("");
        setConfirmPassword("");
        setOtp("");

      } else {
        toast.error(result.message);
      }

    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  }


  async function resendOTPHandler() {
    if (isResending) return;

    setIsResending(true);

    try {
      const result = await resendOTP(email);

      if (result.success) {
        setOtp("");
        setResendTimer(60);
        toast.success("A new verification code has been sent!");
      } else {
        toast.error(result.message);
      }

    } catch (error) {
      toast.error("Unable to resend OTP. Please try again.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className='wrapper'>
      <div className='left-side'>
        <div className='formContainer'>
          {!showVerification && (
            <div className='buttons'>
              <button className={isLogin ? 'active' : " "} onClick={() => setIsLogin(true)}>Login</button>
              <button className={!isLogin ? 'active' : " "} onClick={() => setIsLogin(false)}>Signup</button>
            </div>
          )}
          {showVerification ? (

            <form className="otpForm" onSubmit={verifyOTPHandler} noValidate>

              <div className="otpIcon">
                ✉
              </div>

              <h2>Verify Your Email</h2>

              <p className="otpDescription">
                We've sent a 6-digit verification code to your email address.
              </p>

              <p className="otpEmail">{email}</p>

              <input
                className="otpInput"
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                  setOtp(value);
                }}
                maxLength={6}
                inputMode="numeric"
                autoComplete="one-time-code"
              />

              <button
                className="submitBtn otpVerifyBtn"
                type="submit"
                disabled={isVerifying || otp.length !== 6}
              >
                {isVerifying ? "Verifying..." : "Verify Email"}
              </button>

              <div className="otpResendSection">
                <p>Didn't receive the code?</p>

                <button
                  className="resendBtn"
                  type="button"
                  onClick={resendOTPHandler}
                  disabled={isResending || resendTimer > 0}
                >
                  {isResending
                    ? "Sending..."
                    : resendTimer > 0
                      ? `Resend OTP in ${String(Math.floor(resendTimer / 60)).padStart(2, "0")}:${String(resendTimer % 60).padStart(2, "0")}`
                      : "Resend OTP"
                  }
                </button>
              </div>

            </form>

          ) : isLogin ? (
            <form action="" onSubmit={loginHandler} noValidate>
              <input
                type="email"
                placeholder="Enter Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <div className='passwordField'>
                <input
                  type={!showPassword ? "password" : "text"}
                  placeholder='Enter Password'
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <span
                  className='eyeIcon'
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEye /> : <FaEyeSlash />}
                </span>
              </div>

              <button
                className='submitBtn'
                type='submit'
                disabled={isLoggingIn || !email.trim() || !password}
              >
                {isLoggingIn ? "Logging in..." : "Login"}
              </button>

              <a href='#'>
                New user? Please - <span onClick={() => setIsLogin(false)}>SignUp</span>
              </a>
            </form>
          ) : (
            <form action="" onSubmit={signupHandler} noValidate>
              <input
                type="text"
                placeholder='Enter Name'
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <input
                type="email"
                placeholder='Enter Email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <div className='passwordField'>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder='Enter Password'
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <span
                  className='eyeIcon'
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEye /> : <FaEyeSlash />}
                </span>
              </div>

              <div className='passwordField'>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder='Confirm Password'
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <span
                  className='eyeIcon'
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
                </span>
              </div>

              <button
                className='submitBtn'
                type='submit'
                disabled={isLoggingIn || !email.trim() || !password || !name.trim() || !confirmPassword}
              >
                {isLoggingIn ? "Signing up..." : "SignUp"}
              </button>

              <a href='#'>
                Already a user? Please - <span onClick={() => setIsLogin(true)}>Login</span>
              </a>
            </form>
          )}
        </div>
      </div>

      <div className='imageSide'>
        <div className="right-side-text">
          <h2>Welcome Back to ExpenseTracker</h2>
          <p>Manage your finances with simplicity and precision.</p>
        </div>
        {/* Images are now part of the content, but the text is added below */}
        <div className="imagesGroup">
          <img src={bill} alt="Bill management" className="billImg" />
          <img src={money} alt="Money and POS" className="mmoneyImg" />
        </div>
      </div>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
      />
    </div>
  )
}

export default LoginSignup;