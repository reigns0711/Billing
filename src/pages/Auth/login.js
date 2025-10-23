/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import {
  Button,
  Image,
  Divider,
  Typography,
  Input,
  Col,
  Row,
  Spin,
} from "antd";
import { SafetyCertificateOutlined } from "@ant-design/icons";
import PropTypes from "prop-types";
//components
import "./auth.css";
// import indianFlag from "../../assets/images/indian-flag.png";
import logoMain from "../../assets/images/logo-main-1.png";
// import madeInIndia from "../../assets/images/made-india.png";
import madeInIndia from "../../assets/images/made-in-india-4.png";
import { emailIsValid, phoneIsValid } from "./validations";
import SimpleReactValidator from "simple-react-validator";
import { isEmpty } from "lodash";
import api, { setAuthToken } from "../../helpers";
import { useHistory } from "react-router";
import { toast, ToastContainer } from "react-toastify";
import { MetaTags } from "react-meta-tags";
import moment from "moment";
import { Link } from "react-router-dom";
import useMedia from "use-media-antd-query";
// import "react-toastify/dist/ReactToastify.css";

const { Title } = Typography;

const LoginNew = (props) => {
  const history = useHistory();
  const media = useMedia();
  //State maintenance
  const [otpValue, setOtpValue] = useState("");
  const [locationPosition, setLocationPosition] = useState({
    latitude: "",
    longitude: "",
  });
  const [userValue, setUserValue] = useState("");
  // const [otpLoader, setOtpLoader] = useState(false);
  const [userId, setUserId] = useState("");
  // employee login initial states
  const [anotherMethod, setAnotherMethod] = useState(false);
  const [password, setPassword] = useState("");
  const [userName, setUserName] = useState("");
  const [employeeValidations, setEmployeeValidations] = useState(false);

  //validations
  const simpleValidator = useRef(new SimpleReactValidator());
  const [, forceUpdate] = useState();

  //location finding
  useEffect(() => {
    if (anotherMethod == true) {
      navigator.geolocation.getCurrentPosition(function (position) {
        // console.log("Latitude is :", position.coords);
        setLocationPosition({
          ...locationPosition,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      });
    }
    if (navigator.geolocation) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then(function (result) {
          // console.log(result);
        });
    } else {
      console.log("Geolocation is not supported by this browser.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anotherMethod]);

  //Login functionality
  const [otpButtonDisabled, setOtpButtonDisabled] = useState(false);
  //   const [signInButtonDisabled, setSignInButtonDisabled] = useState(false);

  const [timeLeft, setTimeLeft] = useState(30);
  const [isActive, setIsActive] = useState(false);

  const otpValidations = () => {
    if (simpleValidator.current.allValid()) {
      setOtpButtonDisabled(true);
      setTimeout(() => {
        setOtpButtonDisabled(false);
      }, 2500);
      const user = {
        mobileNo: userValue,
        // otp: otpValue,
      };
      api
        .post("/auth/users/login", user)
        .then((res) => {
          handleResend();
          setGetOtp(true);
          toast.success("OTP Sent to your mobile number");
          // setError("");
          setUserId(res.data.userId);
          return res.data;
        })
        .catch((error) => {
          const errorMsg =
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.error) ||
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.message) ||
            (error && error.message);
          setGetOtp(false);
          toast.error(errorMsg || "There is an issue while login");
          Promise.reject(error);
        });
      // history.push("/user-details");
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
    }
  };

  const signIn = () => {
    if (simpleValidator.current.allValid()) {
      setOtpButtonDisabled(true);
      setTimeout(() => {
        setOtpButtonDisabled(false);
      }, 2500);

      const user = {
        userId: userId,
        // "otp": "228100",
        latitude: locationPosition.latitude,
        longitude: locationPosition.longitude,
        // email: userValue,
        otp: otpValue,
      };
      api
        .post("/auth/users/otpverification", user)
        .then((res) => {
          setAuthToken(res.data.token);
          toast.success("User Logged in successfully");
          localStorage.setItem("authToken", res.data.token);
          localStorage.setItem("loginToken", JSON.stringify(res.data));
          localStorage.setItem("welcomeNotification", true);
          history.push({ pathname: "/dashboard", state: res.data });
          localStorage.setItem("authData", JSON.stringify(res.data));
          return res.data;
        })
        .catch((error) => {
          const errorMsg =
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.error) ||
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.message) ||
            (error && error.message);
          toast.error(errorMsg || "There is an issue while login");
          //  toast.error("Account is inactive contact Admin", {
          //     icon: false,
          //     className: "custom-toast",
          //     bodyClassName: "custom-toast-body",
          //     hideProgressBar: true,
          //   });
          Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
    }
  };

  //signin functionality
  const employeeLogin = () => {
    if (!isEmpty(userName) && !isEmpty(password)) {
      setOtpButtonDisabled(true);
      setTimeout(() => {
        setOtpButtonDisabled(false);
      }, 4000);
      const user = {
        userName: userName,
        password: password,
        latitude: locationPosition.latitude,
        longitude: locationPosition.longitude,
      };
      api
        .post("/auth/users/login", user)
        .then((res) => {
          setUserId(res.data.userId);
          localStorage.setItem("authToken", res.data.token);
          localStorage.setItem("loginToken", JSON.stringify(res.data));
          localStorage.setItem("user", res.data);
          localStorage.setItem("accountDetails", JSON.stringify(res.data.user));
          localStorage.setItem("authData", JSON.stringify(res.data));
          localStorage.setItem("welcomeNotification", true);
          setEmployeeValidations(false);
          // setError("");
          toast.success("User Logged in successfully");
          setTimeout(() => {
            if (res.data.isAdminTwowayAuth == false) {
              history.push("/dashboard");
            } else {
              setGetOtp(true);
              setUserId(res.data.userId);
            }
          }, 2000);
          return res.data;
        })
        .catch((error) => {
          const errorMsg =
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.error) ||
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.message) ||
            (error && error.message);
          toast.error(errorMsg || "There is an issue while login");
          Promise.reject(error);
        });
      // history.push("/user-details");
    } else {
      setEmployeeValidations(true);
    }
  };

  //Onchange
  const onChange = (text) => {
    setOtpValue(text);
  };
  const sharedProps = {
    onChange,
  };

  const validationChange = ({ target: { value: inputValue } }) => {
    const mainInput = document.getElementById("main-input");
    const current_value = inputValue.replace(/ /g, "");
    setUserValue(current_value);

    if (!phoneIsValid(current_value) && !emailIsValid(current_value)) {
      document.getElementById("error-panel").style.display = "block";
      mainInput.value = current_value;
    } else {
      document.getElementById("error-panel").style.display = "none";
      if (phoneIsValid(current_value)) {
        const phoneNumberArr = [...current_value.matchAll(/\d{2}/g)].map(
          (x) => x["0"]
        );
        mainInput.value = phoneNumberArr.join(" ");
        // setuserValue(true);
      }
    }
  };
  const [getOtp, setGetOtp] = useState(false);

  //otp condition false
  const otpInputRef = useRef(null);
  useEffect(() => {
    if (getOtp === true) {
      setTimeout(() => {
        setGetOtp(false);
      }, 30000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getOtp]);

  useEffect(() => {
    if (getOtp === true && userValue) {
      setTimeout(() => {
        otpInputRef.current?.focus(); // Ensure focus on the OTP input field
      }, 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getOtp, userValue]);

  //button styles
  //   const getHoverColors = (colors) =>
  //     colors.map((color) => new TinyColor(color).lighten(5).toString());
  //   const getActiveColors = (colors) =>
  //     colors.map((color) => new TinyColor(color).darken(5).toString());

  //   const colors1 = ["#6253E1", "#04BEFE"];

  //   console.log(otpValue, "otpValue");
  //   console.log(timeLeft, "timeLeft");
  useEffect(() => {
    let timer;
    if (isActive == true) {
      timer = setTimeout(() => {
        if (timeLeft == 0) {
          setTimeLeft(0);
          //   setIsActive(false);
        } else {
          setTimeLeft((prev) => prev - 1);
        }
      }, 1000);
    } else if (timeLeft == 1) {
      setTimeLeft(0);
    }
    return () => clearTimeout(timer);
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, timeLeft]);

  const handleResend = () => {
    setTimeLeft(30);
    setIsActive(true);
    // Trigger your resend OTP logic here
  };

  //window height/width

  function getWindowDimensions() {
    const { innerWidth: width, innerHeight: height } = window;
    return {
      width,
      height,
    };
  }

  const [windowDimensions, setWindowDimensions] = useState(
    getWindowDimensions()
  );

  useEffect(() => {
    function handleResize() {
      setWindowDimensions(getWindowDimensions());
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Login | Mbook</title>
        </MetaTags>
      </div>
      <Col
        md={24}
        xl={24}
        xxl={24}
        sm={24}
        lg={24}
        xs={24}
        className={"login-form-main"}
      >
        <Row
          justify="center"
          align={
            windowDimensions.height >= 700 && windowDimensions.height < 800
              ? "top"
              : windowDimensions.height >= 800 && windowDimensions.height < 900
              ? "top"
              : windowDimensions.height >= 900 && windowDimensions.height < 1000
              ? "middle"
              : windowDimensions.height >= 1000 &&
                windowDimensions.height < 1100
              ? "middle"
              : windowDimensions.height >= 1100 &&
                windowDimensions.height < 1200
              ? "middle"
              : windowDimensions.height >= 1200 && "middle"
          }
          style={{
            minHeight:
              windowDimensions.height >= 700 && windowDimensions.height < 800
                ? "94vh"
                : windowDimensions.height >= 800 &&
                  windowDimensions.height < 900
                ? "94vh"
                : windowDimensions.height >= 900 &&
                  windowDimensions.height < 1000
                ? "100vh"
                : windowDimensions.height >= 1000 &&
                  windowDimensions.height < 1100
                ? "100vh"
                : windowDimensions.height >= 1100 &&
                  windowDimensions.height < 1200
                ? "100vh"
                : windowDimensions.height >= 1200
                ? "100vh"
                : "100vh",
          }}
          className={"w-[100%] mt-[20px]"}
        >
          <Col
            md={11}
            xl={7}
            xxl={
              windowDimensions.width >= 1700 && windowDimensions.width < 1900
                ? 6
                : windowDimensions.width >= 1900 &&
                  windowDimensions.width < 1980
                ? 6
                : windowDimensions.width >= 1980 &&
                  windowDimensions.width < 2200
                ? 5
                : windowDimensions.width >= 2200
                ? 5
                : 6
            }
            lg={9}
            sm={12}
            xs={14}
            className={
              windowDimensions.height < 700
                ? // ? "bg-[white] relative h-[74vh] my-page shadow-lg rounded-lg xxl:p-5 p-6"
                  "bg-[white] relative h-[80vh] my-page shadow-lg rounded-lg xxl:p-5 p-6"
                : windowDimensions.height < 700 && isActive === true && getOtp
                ? "bg-[white] relative h-[80vh] my-page shadow-lg rounded-lg xxl:p-5 p-6"
                : // ?  "bg-[white] relative h-[87vh] my-page shadow-lg rounded-lg xxl:p-5 p-6"
                  "bg-[white] relative my-page shadow-lg rounded-lg xxl:p-5 p-6"
            }
          >
            <Row className="w-[100%]">
              <Col md={24} xl={24} xxl={24} sm={24} lg={24} xs={24}>
                <Link to={"/"} className="flex justify-center w-[100%]">
                  <Image
                    src={logoMain}
                    preview={false}
                    width={40}
                    height={40}
                    className={"mt-1"}
                  />
                  <h1 className="ml-1 font-label font-semibold text-[30px] text-[black]">
                    Mbook
                  </h1>
                </Link>
              </Col>
              <Col md={24} xl={24} xxl={24} sm={24} lg={24} xs={24}>
                <div
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className="mb-2 mt-2 text-[black] text-start"
                >
                  <h1 className="flex text-[black] text-[18px] font-semibold">
                    {anotherMethod
                      ? "Login with your user name"
                      : "Login with your mobile number"}
                    {/* Login with your email or mobile number */}
                  </h1>
                </div>
              </Col>
              {anotherMethod ? (
                <>
                  <Col
                    md={24}
                    xl={24}
                    xxl={24}
                    sm={24}
                    lg={24}
                    xs={24}
                    className="mt-4"
                  >
                    <Input
                      className="p-2 auth-login-label"
                      id="main-input"
                      name="userName"
                      value={userName}
                      rootClassName="font-label"
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Enter your user name"
                    />
                    <p className="flex text-start text-[red] mt-2 mb-2">
                      {employeeValidations == true && isEmpty(userName)
                        ? "user name field is required"
                        : ""}
                    </p>
                  </Col>

                  <Col
                    md={24}
                    xl={24}
                    xxl={24}
                    sm={24}
                    lg={24}
                    xs={24}
                    className="mt-2"
                  >
                    <Input.Password
                      className="p-1.5 font-label"
                      id="main-input"
                      name="password"
                      value={password}
                      style={{
                        fontFamily: "Poppins",
                      }}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      // onChange={validationChange}
                    />
                    <p className="flex text-start text-[red] mt-2 mb-2">
                      {employeeValidations == true && isEmpty(password)
                        ? "password field is required"
                        : ""}
                    </p>
                  </Col>
                </>
              ) : (
                <Col
                  md={24}
                  xl={24}
                  xxl={24}
                  sm={24}
                  lg={24}
                  xs={24}
                  className="mt-4"
                >
                  <Input
                    className="p-2 w-[100%] font-label"
                    id="main-input"
                    name="userValue"
                    value={userValue}
                    style={{
                      fontFamily: "Poppins",
                    }}
                    maxLength={10}
                    rootClassName="font-label"
                    prefix={"+91"}
                    placeholder="Enter your 10 digit mobile number"
                    onChange={validationChange}
                  />
                  {isActive === true && userValue && timeLeft > 0 ? (
                    <div className="flex">
                      <p className="font-label text-[#86868b] text-[11px] text-start mt-1 mb-1">
                        {`Otp Sent to ${userValue}`}
                      </p>
                      <p
                        onClick={() => {
                          setGetOtp(false);
                          setIsActive(false);
                        }}
                        className="ml-1 mt-1 text-[blue] font-label text-[12px] cursor-pointer"
                      >
                        Edit
                      </p>
                    </div>
                  ) : (
                    <p className="font-label text-[#86868b] text-[11px] text-start mt-1 mb-1">
                      {"We will be sending an OTP to this number"}
                    </p>
                  )}

                  <p className="text-start text-[11px] font-label text-[red] mt-2 mb-3">
                    {simpleValidator.current.message(
                      "Email or mobile",
                      userValue,
                      "required"
                    )}
                  </p>
                  <div
                    id="error-panel"
                    style={{
                      display: "none",
                      marginTop: "-15px",
                      marginBottom: "10px",
                    }}
                  >
                    {isEmpty(userValue) ? (
                      ""
                    ) : (
                      <p className="text-start text-[#ff0000]">
                        The email or mobile field is not valid
                      </p>
                    )}
                  </div>
                  {isActive === true && userValue && timeLeft > 0 ? (
                    <>
                      {/* <Flex
                      gap="middle"
                      align="flex-start"
                      style={{
                        marginTop: "10px",
                        marginBottom: "20px",
                        marginLeft: "10px",
                      }}
                      vertical
                    > */}
                      <Row className="flex justify-center w-[100%]">
                        <Title
                          style={{
                            marginBottom: "-5px",
                          }}
                          level={6}
                        ></Title>
                        <Input.OTP
                          ref={otpInputRef}
                          formatter={(str) => str.toUpperCase()}
                          {...sharedProps}
                        />
                      </Row>
                      {/* </Flex>{" "} */}
                    </>
                  ) : (
                    ""
                  )}
                </Col>
              )}

              <Col md={24} xl={24} xxl={24} sm={24} lg={24} xs={24}>
                <div className="w-[100%] mt-7">
                  <Button
                    type="primary"
                    // disabled={
                    //   !userValue || otpButtonDisabled
                    //     ? true
                    //     : (userValue && getOtp) || isEmpty(error)
                    //     ? false
                    //     : false
                    // }
                    // disabled={otpButtonDisabled ? true : false}
                    className={
                      otpButtonDisabled
                        ? "pointer-events-none opacity-1 bg-[#7a8edd] flex auth-login-label text-[14px] p-4 w-[100%] hover:scale-105 transition-transform duration-300"
                        : "flex auth-login-label text-[14px] p-4 w-[100%] hover:scale-105 transition-transform duration-300"
                    }
                    onClick={
                      anotherMethod
                        ? employeeLogin
                        : isActive === true && getOtp
                        ? signIn
                        : otpValidations
                    }
                  >
                    <p className="mr-1">{otpButtonDisabled ? <Spin /> : ""}</p>{" "}
                    {
                      // otpLoader
                      //   ? "Loading..."
                      //   :
                      anotherMethod
                        ? "Continue with Your User Name"
                        : isActive === true
                        ? "Verify with OTP"
                        : "Continue with Mobile Number >>"
                    }
                  </Button>
                </div>
                <>
                  {anotherMethod ? (
                    ""
                  ) : isActive === true && timeLeft > 1 ? (
                    <p className="font-label text-[12px] text-center text-sm text-[red] mt-1">
                      Resend OTP in {timeLeft} sec
                    </p>
                  ) : (
                    timeLeft === 0 &&
                    userValue && (
                      <div className="flex justify-center mt-2">
                        <button
                          onClick={() => otpValidations()}
                          className="font-label text-center text-[#eb3e43] underline"
                        >
                          Resend OTP
                        </button>
                      </div>
                    )
                  )}
                </>
              </Col>
              <Col md={24} xl={24} xxl={24} sm={24} lg={24} xs={24}>
                <Divider
                  style={{
                    fontWeight: 600,
                    fontFamily: "Poppins",
                    marginTop: "20px",
                    fontSize: "16px",
                  }}
                >
                  {" "}
                  <SafetyCertificateOutlined /> 100% secure
                </Divider>
                <div
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className="mb-2 mt-[20px] text-[12px] text-[black] flex justify-center"
                >
                  <h1
                    className={
                      media === "xs" || media === "sm"
                        ? "text-[#768ea7]"
                        : "text-[#768ea7]"
                    }
                  >
                    Want to change your login method?{" "}
                    <span
                      onClick={() => setAnotherMethod(!anotherMethod)}
                      className="cursor-pointer pl-1 font-semibold text-[13px] text-[#1677ff]"
                    >
                      {anotherMethod
                        ? "Use default method"
                        : "Use another method"}
                    </span>
                    {/* <p></p> */}
                  </h1>
                </div>
                {/* <Col md={24} xl={24} xxl={24} sm={24} lg={24} xs={24}> */}
                {/* <div className="flex flex-row justify-center mt-[20px] w-[100%]">
                  <Image
                    src={madeInIndia}
                    alt="Made in India"
                    className="w-auto mr-2"
                    preview={false}
                    width={100}
                    height={80}
                  />
                </div> */}
                {/* </Col> */}
                <div className="flex flex-col justify-center mt-4 mb-6 w-[100%]">
                  {/* <h1 className="font-label text-[#86868b] text-[11px]">
                    By continuing you agree to our Terms & Policy
                  </h1> */}
                  <p className="font-label text-[#86868b] text-[12px]">
                    Made in India <span className="font-semibold"> |</span>
                    {"  "}
                    All rights reserved ©{moment().format("YYYY")}
                  </p>
                </div>
              </Col>
              <Col md={24} xl={24} xxl={24} sm={24} lg={24} xs={24}>
                <div
                  className={
                    "absolute bottom-[-55px] center-0 flex flex-row justify-center mt-[-40px] w-[100%]"
                  }
                >
                  <Image
                    src={madeInIndia}
                    alt="Made in India"
                    className="w-auto mr-2"
                    preview={false}
                    width={75}
                    height={75}
                  />
                </div>
              </Col>
            </Row>
          </Col>
          <Col
            md={24}
            xl={24}
            xxl={24}
            sm={24}
            lg={24}
            xs={24}
            className={
              windowDimensions.height > 900 && windowDimensions.height < 1000
                ? "mt-[-190px]"
                : windowDimensions.height >= 1000
                ? "mt-[-234px]"
                : ""
            }
          >
            <div className="flex flex-col justify-center mt-4 mb-6 w-[100%]">
              <h1 className="font-label text-[#86868b] text-[12px]">
                By continuing you agree to our Terms & Policy
              </h1>
              <p className="font-label text-[#86868b] text-[12px]">
                ©{moment().format("YYYY")} Mbook. All rights reserved
                {/* {moment().format("YYYY")} Mbook, Mequals Technologies. All
                rights reserved */}
              </p>
            </div>
            {/* <div className="flex flex-row justify-center mt-[-40px] w-[100%]">
              <Image
                src={madeInIndia}
                alt="Made in India"
                className="w-auto mr-2"
                preview={false}
                width={100}
                height={80}
              />
            </div> */}
          </Col>
        </Row>
      </Col>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        style={{
          fontSize: "12px",
          fontFamily: "Poppins",
        }}
        pauseOnHover
        theme="dark"
      />
    </React.Fragment>
  );
};

LoginNew.propTypes = {
  onRegister: PropTypes.any,
};

export default LoginNew;
