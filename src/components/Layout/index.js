/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  SettingFilled,
  DownOutlined,
  PlusOutlined,
  RightOutlined,
  SettingOutlined,
  MessageOutlined,
  SafetyCertificateOutlined,
  ArrowLeftOutlined,
  LogoutOutlined,
  WhatsAppOutlined,
  CrownOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import Notification from "../../assets/images/notification.png";
import PropTypes from "prop-types";
import { PiUserSoundFill } from "react-icons/pi";
import { useHistory, withRouter } from "react-router-dom";
import {
  Avatar,
  Button,
  Layout,
  Divider,
  Popover,
  theme,
  Tooltip,
  Typography,
  FloatButton,
} from "antd";
import { Link } from "react-router-dom";
import "./index.css";
import { isEmpty, isUndefined } from "lodash";
import toast, { Toaster } from "react-hot-toast";
import { LuShieldAlert } from "react-icons/lu";
import useMedia from "use-media-antd-query";
import { useDispatch, useSelector } from "react-redux";
import { loadOrganizationList } from "../../store/organisation/actions";
import api from "../../helpers";
import { IoRocketOutline } from "react-icons/io5";
import { FcExpired } from "react-icons/fc";
import { createPages, items, settingsList } from "./data";
// import { authProtectedRoutes } from "../../routes/index";
const { Header, Content, Footer, Sider } = Layout;

const LayoutMain = (props) => {
  const [collapsed, setCollapsed] = useState(false);
  const [createPagesList, setCreatePagesList] = useState(false);
  const [subMenuSelected, setSubMenuSelected] = useState("");
  const [settingsMenu, setSettingsMenu] = useState("");
  const [globalMenu, setGlobalMenu] = useState("");
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  const { organization_list = [] } = useSelector((state) => state.Organisation);
  const media = useMedia();
  //values from login response
  const userName = localStorage.getItem("authData");
  const createPageName = localStorage.getItem("createPageName");

  const userNameDetails = JSON.parse(userName);
  const userAdmin = !isEmpty(userNameDetails)
    ? userNameDetails.user.isAdmin
    : "";
  const organizationId =
    !isEmpty(userNameDetails) &&
    userNameDetails.user &&
    userNameDetails.user.organizations.length > 0
      ? userNameDetails.user.organizations[0].organizationId
      : "";
  const userId = !isEmpty(userNameDetails) ? userNameDetails.user._id : "";

  const usersList = { userId: userId, organizationId: organizationId };

  const userInfoDetails =
    !isEmpty(organization_list) &&
    organization_list !== undefined &&
    organization_list.organizationName
      ? organization_list.organizationName
      : !isEmpty(userNameDetails) &&
        userNameDetails.user &&
        userNameDetails.user.organizations.length > 0
      ? userNameDetails.user.organizations[0].organizationName
      : "";
  const userMobileNo =
    !isEmpty(organization_list) &&
    organization_list !== undefined &&
    organization_list.organizationPhone
      ? organization_list.organizationPhone
      : !isEmpty(userNameDetails)
      ? userNameDetails.user.mobileNo
      : "";
  const isSubscribe =
    !isEmpty(organization_list) &&
    organization_list !== undefined &&
    organization_list.isSubscriptionExpired
      ? organization_list.isSubscriptionExpired
      : false;
  const dayLeft =
    !isEmpty(organization_list) &&
    organization_list !== undefined &&
    organization_list.daysLeft
      ? organization_list.daysLeft
      : 0;

  const userNameAvatar = !isEmpty(userInfoDetails)
    ? userInfoDetails.slice(0, 1)
    : "";

  const profileName = userInfoDetails ? userInfoDetails : "";
  const profileNameAvatar = !isEmpty(profileName)
    ? profileName.slice(0, 1)
    : "";

  useEffect(() => {
    if (media === "md" || media === "sm" || media === "xs") {
      setCollapsed(true);
    } else {
      setCollapsed(false);
    }
  }, [media]);

  //values from login response end

  //settings screen
  const [settingsScreen, setSettingsScreen] = useState(false);
  const settingsMode =
    props && props.location && !isEmpty(props.location.state)
      ? props.location.state.settingsMode
      : false;
  const menuPath = props && props.location ? props.location.pathname : "";

  useEffect(() => {
    if (menuPath === "/settings/user-roles") {
      setSettingsScreen(true);
      setSettingsMenu("Manage Users");
    }
  }, [menuPath]);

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

  // const [downloadLoading, setDownloadLoading] = useState(false);

  useEffect(() => {
    function handleResize() {
      setWindowDimensions(getWindowDimensions());
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const dispatch = useDispatch();
  const history = useHistory();

  const hasFetched = useRef(false);
  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    dispatch(loadOrganizationList(usersList));
    api
      .post("/org/getorganization", usersList)
      .then((res) => {
        localStorage.setItem("organizationDetails", JSON.stringify(res.data));
        return res.data;
      })
      .catch((error) => {
        const errorMsg =
          error &&
          error.response &&
          error.response.data &&
          error.response.data.isTokenExpired;
        const errorData =
          error &&
          error.response &&
          error.response.data &&
          error.response.data.message;
        if (errorMsg === true) {
          toast.error(
            errorData || "Your session has expired. Please log in again"
          );
          setTimeout(() => {
            history.push("/login");
            localStorage.setItem("accountDetails", "");
            localStorage.setItem("userDetails", "");
            // localStorage.setItem("loginToken", "");
            localStorage.setItem("authToken", "");
            localStorage.setItem("user", "");
            localStorage.setItem("authData", "");
            localStorage.setItem("organizationDetails", "");
          }, 2000);
        }
        return Promise.reject(error);
      });

    // setDownloadLoading(true);
    // setTimeout(() => {
    //   setDownloadLoading(false);
    //   console.log(downloadLoading, "downloadLoading");
    // }, 2000);

    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRefresh = () => {
    dispatch(loadOrganizationList(usersList)); // Redux action

    api
      .post("/org/getorganization", usersList)
      .then((res) => {
        localStorage.setItem("organizationDetails", JSON.stringify(res.data));
        toast.success("Page Refreshed!");
      })
      .catch((error) => {
        const errorMsg = error?.response?.data?.isTokenExpired;
        const errorData = error?.response?.data?.message;

        if (errorMsg === true) {
          toast.error(
            errorData || "Your session has expired. Please log in again"
          );
          setTimeout(() => {
            history.push("/login");
            localStorage.clear();
          }, 2000);
        } else {
          toast.error(errorData || "Failed to refresh data");
        }
      });
  };

  const profileDetails = (
    <div className="hover:rounded-md hover:mr-[-3px] hover:bg-black-200 flex justify-between w-[170px] cursor-pointer">
      <div className="text-start mt-1">
        <Link
          to={{
            pathname: "/profile",
            state: { row: "", data: "login" },
          }}
        >
          <p className="flex text-[14px] font-label font-medium">
            <UserOutlined className="mr-3" /> Profile
          </p>
        </Link>
        <Divider className="w-[264%] mt-[8px] mb-[8px] ml-[-10px]" />
        <p className="flex text-[14px] font-label font-medium">
          <div
            // to={{
            //   pathname: "/login",
            //   state: { row: "", data: "login" },
            // }}
            onClick={() => {
              localStorage.setItem("accountDetails", "");
              localStorage.setItem("userDetails", "");
              localStorage.setItem("loginToken", "");
              localStorage.setItem("authToken", "");
              localStorage.setItem("user", "");
              localStorage.setItem("authData", "");
              localStorage.setItem("organizationDetails", "");
              toast.success("Logged out successfully");
              setTimeout(() => {
                history.push("/login");
              }, 800);
            }}
          >
            <LogoutOutlined className="mr-2" /> Logout
          </div>
        </p>
        {/* <p className="mt-1 text-[12px]">
        Quickly add all your Parties with Excel
      </p> */}
      </div>
      {/* <BiRightArrowAlt size={24} /> */}
    </div>
  );

  return (
    <React.Fragment>
      <Layout
        style={{
          padding: "6px",
        }}
      >
        <Sider
          collapsible
          width={240}
          trigger={null}
          theme={
            settingsMode === true || settingsScreen === true ? "light" : "dark"
          }
          // onScroll={true}
          collapsedWidth={75}
          collapsed={collapsed}
          style={{
            borderRadius: "10px",
            marginRight: "4px",
            overflow: "hidden",
            height: "100%",
            position: "fixed",
            boxShadow: "#dbdbdb 0px 3px 6px 3px",
            transition: collapsed
              ? "all 800ms ease-in-out"
              : "all 800ms ease-in-out",
            opacity: 20,
            // scrollBehavior: "unset",
            border:
              settingsMode === true || settingsScreen === true
                ? ""
                : "2px solid #001529",
          }}
          // onCollapse={(value) => setCollapsed(value)}
        >
          <>
            <div
              style={{
                padding: "5px",
                height:
                  settingsMode === true || settingsScreen === true
                    ? "14%"
                    : windowDimensions.height > 700 &&
                      windowDimensions.height < 800
                    ? "16%"
                    : windowDimensions.height > 800 &&
                      windowDimensions.height < 900
                    ? "14%"
                    : windowDimensions.height > 900 &&
                      windowDimensions.height < 1000
                    ? "13%"
                    : windowDimensions.height >= 1000 &&
                      windowDimensions.height < 1100
                    ? "13%"
                    : windowDimensions.height >= 1100
                    ? "11%"
                    : "18%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                className={
                  settingsMode === true || settingsScreen === true
                    ? "sidebar-settings-header flex"
                    : "flex sidebar-header"
                }
              >
                <div className="flex">
                  <p
                    className={
                      !collapsed
                        ? "profile-avatar capitalize"
                        : "capitalize mobile-profile-avatar"
                    }
                  >
                    {!isEmpty(userInfoDetails) && userNameAvatar
                      ? userNameAvatar
                      : !isEmpty(profileName) && profileNameAvatar
                      ? profileNameAvatar
                      : ""}
                  </p>
                  {!collapsed ? (
                    <div className="mx-1 mt-[-4px]">
                      <h1
                        className={
                          settingsMode === true || settingsScreen === true
                            ? "uppercase ml-2 text-[black] font-medium text-[12px]"
                            : "uppercase ml-2 text-[12px] font-medium"
                        }
                      >
                        {!isEmpty(userInfoDetails)
                          ? userInfoDetails
                          : !isEmpty(profileName)
                          ? profileName
                          : ""}
                      </h1>
                      <h1
                        className={
                          settingsMode === true || settingsScreen === true
                            ? "text-[12px] text-[black]"
                            : !isEmpty(userInfoDetails) &&
                              userInfoDetails.length < 10
                            ? "ml-[15px] text-[12px] text-[#ababab]"
                            : "text-[12px] text-[#ababab]"
                        }
                      >
                        {!isEmpty(userInfoDetails) ? userMobileNo : ""}
                      </h1>
                    </div>
                  ) : (
                    ""
                  )}
                </div>
                {settingsMode === true || settingsScreen === true ? (
                  <Tooltip placement="right" title={"S Phoenix"}></Tooltip>
                ) : (
                  <>
                    {!collapsed ? (
                      <Tooltip placement="right" title={"S Phoenix"}>
                        <div
                          onClick={() => setSettingsScreen(true)}
                          className={"profile-settings"}
                        >
                          <Link
                            to={{
                              pathname: "/settings/manage-business",
                              state: {
                                settingsMode: true,
                              },
                            }}
                          >
                            <SettingFilled width={30} height={30} />
                          </Link>
                        </div>
                      </Tooltip>
                    ) : (
                      ""
                    )}
                  </>
                )}
              </div>
              {settingsMode === true || settingsScreen === true ? (
                <div
                  className={
                    !collapsed
                      ? "dashboard-routing"
                      : "mobile-dashboard-routing"
                  }
                >
                  <Link
                    to={{
                      pathname: "/dashboard",
                    }}
                    style={{
                      fontFamily: "Poppins",
                      fontSize: "12px",
                    }}
                    onClick={() => setSettingsScreen(false)}
                  >
                    <ArrowLeftOutlined className="mr-2" />{" "}
                    {!collapsed ? "Back to Dashboard" : ""}
                  </Link>
                </div>
              ) : (
                <div
                  className="flex mt-2 w-[100%]"
                  onClick={() => {
                    setCreatePagesList(!createPagesList);
                  }}
                >
                  <Button
                    style={{
                      fontFamily: "Poppins",
                    }}
                    className={
                      !collapsed && createPagesList === false
                        ? "invoice-btn text-[12px] w-[100%]"
                        : !collapsed && createPagesList === true
                        ? "invoice-create-page-btn text-[12px] w-[100%]"
                        : "mobile-invoice-btn text-[12px] w-[100%]"
                    }
                    // href="/create-sales-invoice"
                  >
                    <p
                      className={
                        !collapsed
                          ? "text-[12px] text-[600]"
                          : "ml-1 text-[12px] text-[600]"
                      }
                    >
                      <PlusOutlined />
                    </p>{" "}
                    {!collapsed &&
                    createPageName &&
                    createPageName !== "" &&
                    createPageName !== undefined
                      ? createPageName
                      : !collapsed
                      ? "Create Sales Invoice"
                      : ""}
                  </Button>
                  {!collapsed ? (
                    <DownOutlined
                      className={
                        createPagesList === true
                          ? "cursor-pointer bg-[white] p-[9px] text-[black] rounded-tr-xl"
                          : "cursor-pointer bg-[white] p-[9px] text-[black] rounded-r-xl"
                      }
                    />
                  ) : (
                    ""
                  )}
                </div>
              )}
            </div>
            {settingsMode === true || settingsScreen === true ? (
              <div
                className={
                  windowDimensions.height >= 1000 &&
                  windowDimensions.height <= 1100
                    ? "mt-[-50px] scroll-settings-layout ml-[7px] mr-[7px] h-[69%]"
                    : windowDimensions.height > 1100 &&
                      windowDimensions.height < 1350
                    ? "mt-[-50px] scroll-settings-layout ml-[7px] mr-[7px] h-[63%]"
                    : windowDimensions.height >= 1350
                    ? "mt-[-80px] scroll-settings-layout ml-[7px] mr-[7px] h-[55%]"
                    : "mt-5 scroll-settings-layout ml-[7px] mr-[7px] h-[71%]"
                }
              >
                {settingsList.map((data, index) => {
                  return (
                    <div className="mt-1 mb-3 pl-2.5 pr-2.5">
                      <Link
                        to={{
                          pathname: data.label.props.to.pathname,
                          state: {
                            settingsMode: true,
                          },
                        }}
                        onClick={() => {
                          setSettingsMenu(data.key);
                        }}
                        key={index}
                        className={
                          settingsMenu === data.key ||
                          menuPath === data.label.props.to.pathname
                            ? "flex text-[#ffffff] sidebar-header-list font-medium bg-[#4399e9] p-2 rounded-2xl"
                            : "flex text-[#000000] sidebar-header-list font-medium hover:bg-[#ebebeb] p-2 rounded-2xl"
                        }
                      >
                        <p
                          className={
                            collapsed === true
                              ? "ml-1 hover:text-[#ffffff]"
                              : "mr-2 hover:text-[#ffffff]"
                          }
                        >
                          {data.icon}
                        </p>
                        {collapsed === true ? (
                          ""
                        ) : (
                          <h1 className="hover:text-[#ffffff">{data.label}</h1>
                        )}
                      </Link>
                    </div>
                  );
                })}

                {/* <Menu
                  theme="light"
                  // defaultSelectedKeys={["dashboard"]}
                  mode="inline"
                  triggerSubMenuAction="click"
                  rootClassName="leading-relaxed"
                  selectable={true}
                  activeKey={menuPath}
                  onClick={() => setSettingsScreen(true)}
                  className={
                    "text-start border-none sidebar-header-list mt-[10px] text-[#171772] font-medium"
                  }
                  items={settingsList}
                /> */}
              </div>
            ) : (
              <div
                className={
                  // mt-2
                  windowDimensions.height > 700 && windowDimensions.height < 800
                    ? "scroll-layout h-[70%]"
                    : windowDimensions.height > 800 &&
                      windowDimensions.height < 900
                    ? "scroll-layout h-[72%]"
                    : windowDimensions.height > 900 &&
                      windowDimensions.height < 1000
                    ? "scroll-layout h-[73%]"
                    : windowDimensions.height >= 1000 &&
                      windowDimensions.height < 1100
                    ? "scroll-layout h-[73%]"
                    : windowDimensions.height > 1100
                    ? "scroll-layout h-[64%]"
                    : "scroll-layout h-[68%]"
                }
                style={
                  createPagesList === true
                    ? {
                        background: "white",
                        marginLeft: "5px",
                        marginRight: "5px",
                        marginTop:
                          windowDimensions.height >= 1000 ? "-36px" : "-14px",
                        // borderRadius: "10px",
                        paddingTop: "14px",
                      }
                    : {}
                }
              >
                <div
                  style={{
                    display: createPagesList === true ? "none" : "",
                  }}
                  className={
                    !collapsed && isSubscribe === false
                      ? "subscribe-feature-pricing"
                      : !collapsed
                      ? "feature-pricing"
                      : "mobile-feature-pricing"
                  }
                >
                  {/* <a href="/dashboard"> */}
                  <div className="text-[black] w-[100%] text-[11px]">
                    <div className="flex justify-center">
                      {collapsed && isSubscribe === true ? (
                        <Link
                          to={{
                            pathname: "/pricing-details",
                            // state: {
                            //   settingsMode: true,
                            // },
                          }}
                        >
                          <CrownOutlined
                            className={!collapsed ? "" : "text-[18px]"}
                          />
                        </Link>
                      ) : collapsed && isSubscribe === false ? (
                        <Link
                          to={{
                            pathname: "/pricing-details",
                            // state: {
                            //   settingsMode: true,
                            // },
                          }}
                        >
                          <CrownOutlined
                            className={!collapsed ? "" : "text-[18px]"}
                          />
                        </Link>
                      ) : (
                        <h1 className="w-[100%] flex font-semibold ml-6 text-center font-label text-[11.5px]">
                          {dayLeft === 0 ? (
                            <FcExpired className="text-[16px] mr-1" />
                          ) : (
                            <LuShieldAlert className="text-[16px] mr-1" />
                          )}
                          {dayLeft === 0
                            ? "Your free trial is expired"
                            : `${dayLeft} Days left for expiry`}
                        </h1>
                      )}

                      {/* {!collapsed ? (
                        <div className="text-start text-[11px] font-semibold font-label ml-1 mt-0.5">
                          Remove Watermark from Invoices
                        </div>
                      ) : (
                        ""
                      )} */}
                    </div>
                    {!collapsed && isSubscribe === true ? (
                      <div className="flex justify-center text-[#ffffff] rounded-lg pr-[8px] pl-[8px] pt-[1px] pb-[1px] text-[700]">
                        <Link
                          to={{
                            pathname: "/pricing-details",
                            // state: {
                            //   settingsMode: true,
                            // },
                          }}
                        >
                          <div className="justify-center bg-[white] pt-[0.8px] pb-[0.8px] pr-5 pl-5 text-[black] hover:text-[#2275d7] rounded-lg font-label ml-3 flex text-[11.8px] text-[600]">
                            Subscribe Now
                            <IoRocketOutline className="ml-1 text-[#2275d7] mt-[1px] text-[14px]" />
                          </div>
                        </Link>
                      </div>
                    ) : (
                      ""
                    )}
                    {/* {!collapsed ? (
                        <div className="ml-5 bg-[#d01717] text-[#ffffff] rounded-lg pr-[8px] pl-[8px] pt-[1px] pb-[1px] text-[700]">
                          4 Days Left
                        </div>
                      ) : (
                        ""
                      )} */}
                  </div>
                  {/* </a> */}
                </div>
                {createPagesList === true
                  ? createPages.length > 0 &&
                    createPages.map((data, index) => {
                      return (
                        <div
                          key={index}
                          className="z-100 mb-2 bg-[white] pl-2.5 pr-2.5"
                        >
                          {/* <div key={index} className="mt-2 mb-2 pl-2.5 pr-2.5"> */}
                          <Link
                            onClick={() => {
                              localStorage.setItem(
                                "createPageName",
                                data.label
                              );
                            }}
                            to={{
                              pathname: data.pathname,
                            }}
                            className={
                              // globalMenu === data.label ||
                              menuPath == data.pathname
                                ? "flex justify-between text-[#ffffff] sidebar-header-create-list font-medium bg-[#4399e9bf] p-2 rounded-2xl"
                                : "flex justify-between text-[black] sidebar-header-create-list font-medium hover:bg-[#d3d3d3b0] p-2 rounded-2xl"
                            }
                          >
                            <div className="flex">
                              <p className="mr-2">{data.icon}</p>
                              {collapsed ? (
                                ""
                              ) : (
                                <h1
                                  className={
                                    data.label === "Expenses" ? "mt-[-2px]" : ""
                                  }
                                >
                                  {data.label}
                                </h1>
                              )}
                            </div>
                          </Link>
                        </div>
                      );
                    })
                  : items.length > 0 &&
                    items.map((data, index) => {
                      // const subMenuPathName =
                      //   data &&
                      //   data.children &&
                      //   data.children.length > 0 &&
                      //   menuPath
                      //     ? data.children.find(
                      //         (subMenu) => subMenu.pathname == menuPath
                      //       )
                      //     : "";
                      const subMenuPath =
                        data &&
                        data.children &&
                        data.children.length > 0 &&
                        menuPath
                          ? data.children.find(
                              (subMenu) => subMenu.pathname == menuPath
                            )
                          : "";
                      const subMenuPathName =
                        subMenuPath && subMenuPath.pathname;
                      return (
                        <div key={index} className="mb-2 pl-2.5 pr-2.5">
                          {/* <div key={index} className="mt-2 mb-2 pl-2.5 pr-2.5"> */}
                          <Link
                            onClick={() => {
                              if (
                                data.label === "General" ||
                                data.label === "Accounting Solutions" ||
                                data.label === "Support"
                              ) {
                                setGlobalMenu("");
                              }
                              if (data.label) {
                                setGlobalMenu(data.label);
                              } else {
                                setGlobalMenu(data.label);
                              }
                              if (
                                subMenuSelected === data.label &&
                                data.children &&
                                data.children.length > 0
                              ) {
                                setSubMenuSelected("");
                              } else {
                                setSubMenuSelected(data.label);
                              }
                            }}
                            to={{
                              pathname: data.pathname,
                            }}
                            className={
                              // globalMenu === data.label ||
                              menuPath == data.pathname
                                ? "flex justify-between text-[#ffffff] sidebar-header-list font-medium bg-[#4399e9bf] p-2 rounded-2xl"
                                : data.label === "General" ||
                                  data.label === "Accounting Solutions" ||
                                  data.label === "Support"
                                ? "flex justify-between text-[lightgray] sidebar-header-list font-medium p-2 rounded-2xl"
                                : "flex justify-between text-[lightgray] sidebar-header-list font-medium hover:bg-[#7b6f6fb0] p-2 rounded-2xl"
                            }
                          >
                            {data.label === "General" ||
                            data.label === "Accounting Solutions" ||
                            data.label === "Support" ? (
                              <div className="mb-[-6px]">
                                <h1
                                  className={
                                    collapsed
                                      ? "ml-[-16px] uppercase text-[10px] text-[#ffffff]"
                                      : "ml-[-3px] uppercase text-[10px] text-[#ffffff]"
                                  }
                                >
                                  {data.label}
                                </h1>
                              </div>
                            ) : (
                              <div className="flex">
                                <p className="mr-2">{data.icon}</p>
                                {collapsed ? (
                                  ""
                                ) : (
                                  <h1
                                    className={
                                      data.label === "Expenses" ||
                                      data.label === "Ticketing"
                                        ? "mt-[-2px]"
                                        : ""
                                    }
                                  >
                                    {data.label}
                                  </h1>
                                )}
                              </div>
                            )}
                            {(subMenuPathName !== undefined &&
                              menuPath === subMenuPathName &&
                              data.children &&
                              data.children.length > 0) ||
                            (subMenuSelected === data.label &&
                              data.children &&
                              data.children.length > 0) ? (
                              //   ||
                              // (data.children &&
                              //   data.children.length > 0 &&
                              //   subMenuPath &&
                              //   subMenuPath.pathname == menuPath)
                              <DownOutlined
                                className="mt-1"
                                onClick={() => {
                                  setSubMenuSelected("");
                                  // setSubMenuPath("");
                                }}
                              />
                            ) : data.children && data.children.length > 0 ? (
                              <RightOutlined
                                className="mt-1"
                                onClick={() => {
                                  setSubMenuSelected(data.label);
                                  // setSubMenuPath(subMenuPathName);
                                }}
                              />
                            ) : (
                              ""
                            )}{" "}
                          </Link>
                          <div className="ml-2 mt-2 bg-[#181717] rounded-lg">
                            {(subMenuPathName !== undefined &&
                              menuPath === subMenuPathName) ||
                            (subMenuSelected == data.label &&
                              data.children &&
                              data.children.length > 0)
                              ? // ||
                                // (menuPath == data.pathname &&
                                //   data.children &&
                                //   data.children.length > 0) ||
                                // (data.children &&
                                //   data.children.length > 0 &&
                                //   subMenuPath &&
                                //   subMenuPath.pathname == menuPath)
                                data.children.map((subMenu, index) => {
                                  return (
                                    <div
                                      onClick={() => {
                                        setGlobalMenu(subMenu.label);
                                      }}
                                      key={index}
                                    >
                                      <Link
                                        to={{
                                          pathname: subMenu.pathname,
                                        }}
                                        className={
                                          globalMenu === subMenu.label ||
                                          menuPath === subMenu.pathname
                                            ? "flex text-[10px] text-[#ffffff] sidebar-header-list font-medium bg-[#4399e9bf] p-1 pl-2 pb-2 pt-2 mb-2 rounded-2xl"
                                            : "flex text-[10px] text-[lightgray] sidebar-header-list font-medium hover:bg-[#7b6f6fb0] p-1 pl-2 pb-2 pt-2 mb-2 rounded-2xl"
                                        }
                                      >
                                        <p className="text-[12px] mr-2 mt-1 hover:text-[#ffffff]">
                                          {subMenu.icon}
                                        </p>
                                        {collapsed ? (
                                          ""
                                        ) : (
                                          <h1 className="text-[12px] hover:text-[#ffffff">
                                            {subMenu.label}
                                          </h1>
                                        )}
                                      </Link>
                                    </div>
                                  );
                                })
                              : ""}
                          </div>
                        </div>
                      );
                    })}

                {/* {items.length > 0 &&
                  items.map((data, index) => {
                    // const subMenuPathName =
                    //   data &&
                    //   data.children &&
                    //   data.children.length > 0 &&
                    //   menuPath
                    //     ? data.children.find(
                    //         (subMenu) => subMenu.pathname == menuPath
                    //       )
                    //     : "";
                    const subMenuPath =
                      data &&
                      data.children &&
                      data.children.length > 0 &&
                      menuPath
                        ? data.children.find(
                            (subMenu) => subMenu.pathname == menuPath
                          )
                        : "";
                    const subMenuPathName = subMenuPath && subMenuPath.pathname;
                    return (
                      <div key={index} className="mb-2 pl-2.5 pr-2.5">
                        
                        <Link
                          onClick={() => {
                            if (
                              data.label === "General" ||
                              data.label === "Accounting Solutions"
                            ) {
                              setGlobalMenu("");
                            }
                            if (data.label) {
                              setGlobalMenu(data.label);
                            } else {
                              setGlobalMenu(data.label);
                            }
                            if (
                              subMenuSelected === data.label &&
                              data.children &&
                              data.children.length > 0
                            ) {
                              setSubMenuSelected("");
                            } else {
                              setSubMenuSelected(data.label);
                            }
                          }}
                          to={{
                            pathname: data.pathname,
                          }}
                          className={
                            // globalMenu === data.label ||
                            menuPath == data.pathname
                              ? "flex justify-between text-[#ffffff] sidebar-header-list font-medium bg-[#4399e9bf] p-2 rounded-2xl"
                              : data.label === "General" ||
                                data.label === "Accounting Solutions"
                              ? "flex justify-between text-[lightgray] sidebar-header-list font-medium p-2 rounded-2xl"
                              : "flex justify-between text-[lightgray] sidebar-header-list font-medium hover:bg-[#7b6f6fb0] p-2 rounded-2xl"
                          }
                        >
                          {data.label === "General" ||
                          data.label === "Accounting Solutions" ? (
                            <div className="mb-[-6px]">
                              <h1
                                className={
                                  collapsed
                                    ? "ml-[-16px] uppercase text-[10px] text-[#ffffff]"
                                    : "ml-[-3px] uppercase text-[10px] text-[#ffffff]"
                                }
                              >
                                {data.label}
                              </h1>
                            </div>
                          ) : (
                            <div className="flex">
                              <p className="mr-2">{data.icon}</p>
                              {collapsed ? (
                                ""
                              ) : (
                                <h1
                                  className={
                                    data.label === "Expenses" ? "mt-[-2px]" : ""
                                  }
                                >
                                  {data.label}
                                </h1>
                              )}
                            </div>
                          )}
                          {(subMenuPathName !== undefined &&
                            menuPath === subMenuPathName &&
                            data.children &&
                            data.children.length > 0) ||
                          (subMenuSelected === data.label &&
                            data.children &&
                            data.children.length > 0) ? (
                           
                            <DownOutlined
                              className="mt-1"
                              onClick={() => {
                                setSubMenuSelected("");
                                // setSubMenuPath("");
                              }}
                            />
                          ) : data.children && data.children.length > 0 ? (
                            <RightOutlined
                              className="mt-1"
                              onClick={() => {
                                setSubMenuSelected(data.label);
                                // setSubMenuPath(subMenuPathName);
                              }}
                            />
                          ) : (
                            ""
                          )}{" "}
                        </Link>
                        <div className="ml-2 mt-2 bg-[#181717] rounded-lg">
                          {(subMenuPathName !== undefined &&
                            menuPath === subMenuPathName) ||
                          (subMenuSelected == data.label &&
                            data.children &&
                            data.children.length > 0)
                            ? // ||
                              // (menuPath == data.pathname &&
                              //   data.children &&
                              //   data.children.length > 0) ||
                              // (data.children &&
                              //   data.children.length > 0 &&
                              //   subMenuPath &&
                              //   subMenuPath.pathname == menuPath)
                              data.children.map((subMenu, index) => {
                                return (
                                  <div
                                    onClick={() => {
                                      setGlobalMenu(subMenu.label);
                                    }}
                                    key={index}
                                  >
                                    <Link
                                      to={{
                                        pathname: subMenu.pathname,
                                      }}
                                      className={
                                        globalMenu === subMenu.label ||
                                        menuPath === subMenu.pathname
                                          ? "flex text-[10px] text-[#ffffff] sidebar-header-list font-medium bg-[#4399e9bf] p-1 pl-2 pb-2 pt-2 mb-2 rounded-2xl"
                                          : "flex text-[10px] text-[lightgray] sidebar-header-list font-medium hover:bg-[#7b6f6fb0] p-1 pl-2 pb-2 pt-2 mb-2 rounded-2xl"
                                      }
                                    >
                                      <p className="text-[12px] mr-2 mt-1 hover:text-[#ffffff]">
                                        {subMenu.icon}
                                      </p>
                                      {collapsed ? (
                                        ""
                                      ) : (
                                        <h1 className="text-[12px] hover:text-[#ffffff">
                                          {subMenu.label}
                                        </h1>
                                      )}
                                    </Link>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                      </div>
                    );
                  })} */}
                {/* <div
                  onClick={() => setSettingsScreen(true)}
                  className={
                    isUndefined(userAdmin)
                      ? "pointer-events-none opacity-25 sidebar-subscribe mt-5"
                      : "sidebar-subscribe mt-5"
                  }
                >
                  <div className="ml-3 flex text-black font-label text-[13px] text-[600]">
                    <h1>Remove Watermark from Invoices</h1>
                  </div>
                  <Link
                    to={{
                      pathname: "/settings/manage-business",
                      state: {
                        settingsMode: true,
                      },
                    }}
                  >
                    <Button className="rounded-lg font-label ml-3 flex text-[14px] text-[600]">
                      Subscribe Now <IoRocketOutline className="ml-1" />
                    </Button>
                  </Link>
                </div>*/}
              </div>
            )}
            {settingsMode === true || settingsScreen === true ? (
              <div className="sidebar-settings-open-menu h-[15%]">
                <Divider
                  style={{
                    borderWidth: "0.2px",
                    marginBottom: "10px",
                  }}
                />
                {!collapsed ? (
                  <div className="flex justify-center ml-2">
                    <Typography
                      style={{
                        fontFamily: "Poppins",
                        fontSize: "12px",
                      }}
                      className="text-[#15213a] font-medium text-[12px]"
                    >
                      <SafetyCertificateOutlined className="mx-1" /> 100% secure
                    </Typography>
                  </div>
                ) : (
                  ""
                )}
              </div>
            ) : (
              <div className="sidebar-settings-main h-[11%]">
                <div
                  onClick={() => setSettingsScreen(true)}
                  className={
                    isUndefined(userAdmin)
                      ? "pointer-events-none opacity-25 sidebar-settings mt-5"
                      : "sidebar-settings mt-5"
                  }
                >
                  <Link
                    to={{
                      pathname: "/settings/manage-business",
                      state: {
                        settingsMode: true,
                      },
                    }}
                  >
                    <div className="ml-3 flex text-[14px] text-[600]">
                      <SettingOutlined className="text-[16px]" />
                      {!collapsed ? (
                        <p className="ml-2 font-label">Settings</p>
                      ) : (
                        ""
                      )}
                    </div>
                  </Link>
                </div>
                {!collapsed ? (
                  <div
                    className={
                      windowDimensions.height > 1000
                        ? "flex justify-center mt-7"
                        : "flex justify-center mt-3"
                    }
                  >
                    {/* <div className="flex space-evenly mt-3 ml-4"> */}
                    <Typography className="font-label text-[#a3a3a3] text-[9px]">
                      <SafetyCertificateOutlined className="mx-1" /> 100% secure
                    </Typography>
                    {/* <Typography className="font-label mx-4 text-start text-[#a3a3a3] text-[9px]">
                      <BankOutlined className="mx-1" />
                      ISO 27001 Certified
                    </Typography> */}
                  </div>
                ) : (
                  ""
                )}
              </div>
            )}
          </>
        </Sider>
        <Layout
          className={
            collapsed ? "pl-[85px]" : settingsMode ? "pl-[250px]" : "pl-[245px]"
          }
          style={{
            transition: collapsed
              ? "all 800ms ease-in-out"
              : "all 800ms ease-in-out",
          }}
        >
          {/* <Header
            style={{
              padding: 0,
              background: colorBgContainer,
              textAlign: "start",
              display: "flex",
              flexDirection: "row",
              borderRadius:
                settingsMode === true || settingsScreen === true ? "8px" : "",
              justifyContent: "space-between",
            }}
          >
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: "16px",
                width: 64,
                height: 64,
              }}
            />
             
            <Popover
              trigger={"click"}
              placement="bottom"
              content={profileDetails}
              className="w-[200px] h-[40px] mt-4 mr-6 border border-gray-100 rounded-md"
            >
              <div className="flex justify-between ">
                <div className="flex pl-2 pr-2">
                  <Avatar
                    style={{
                      backgroundColor: "#8400ff",
                      marginTop: "8px",
                      textTransform: "capitalize",
                    }}
                    size={"small"}
                  >
                    {!isEmpty(userInfoDetails) && userNameAvatar
                      ? userNameAvatar
                      : !isEmpty(profileName) && profileNameAvatar
                      ? profileNameAvatar
                      : ""}
                  </Avatar>{" "}
                  <h1 className="uppercase mt-[-12px] text-[12px] ml-1 text-[black] font-semibold">
                    {!isEmpty(userInfoDetails)
                      ? userInfoDetails
                      : !isEmpty(profileName)
                      ? profileName
                      : ""}
                  </h1>
                </div>
                <DownOutlined className="cursor-pointer pl-2 pr-2" />
              </div>
            </Popover>
          </Header> */}

          <Header
            style={{
              padding: 0,
              background: colorBgContainer,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: "Poppins",
              borderRadius:
                settingsMode === true || settingsScreen === true ? "8px" : "",
            }}
            className="px-4 py-2"
          >
            {/* Left side */}
            <div className="flex items-center gap-4">
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{ fontSize: "16px", width: 48, height: 48 }}
              />

              <div className="hidden lg:flex items-center gap-2 text-[12px] text-gray-500">
                <p>
                  Last Update: {new Date().toLocaleDateString()} |{" "}
                  {new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
                <span
                  onClick={handleRefresh}
                  className="text-blue-500 cursor-pointer flex items-center"
                >
                  <ReloadOutlined className="mr-1" />
                  Refresh
                </span>
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              <div className="hidden lg:flex items-center gap-3">
                <Button className="border-2 text-black rounded-md px-3 h-[30px]">
                  <img
                    src={Notification}
                    alt="notification"
                    className="w-4 h-4"
                  />
                </Button>

                <Button className="text-[12px] font-label border bg-white text-black rounded-md px-3 h-[30px] flex items-center">
                  <PiUserSoundFill className="mr-2 text-[14px]" />
                  Share Suggestion
                </Button>

                <Button
                  onClick={() =>
                    window.open("https://wa.me/919876543210", "_blank")
                  }
                  className="text-[12px] font-label bg-blue-100 text-blue-700 rounded-md px-3 h-[30px] opacity-50 flex items-center"
                >
                  <MessageOutlined className="mr-1 text-[14px]" />
                  Chat Support
                </Button>
              </div>

              <Popover
                trigger={"click"}
                placement="bottom"
                content={profileDetails}
                className="w-[200px] h-[40px] mt-1 mr-6 border border-gray-100 rounded-md"
              >
                <div className="flex justify-between ">
                  <div className="flex pl-2 pr-2">
                    <Avatar
                      style={{
                        backgroundColor: "#8400ff",
                        marginTop: "7px",
                        textTransform: "capitalize",
                      }}
                      size={"small"}
                    >
                      {!isEmpty(userInfoDetails) && userNameAvatar
                        ? userNameAvatar
                        : !isEmpty(profileName) && profileNameAvatar
                        ? profileNameAvatar
                        : ""}
                    </Avatar>{" "}
                    <h1 className="uppercase mt-[-12px] text-[12px] ml-1 text-[black] font-semibold">
                      {!isEmpty(userInfoDetails)
                        ? userInfoDetails
                        : !isEmpty(profileName)
                        ? profileName
                        : ""}
                    </h1>
                  </div>
                  <DownOutlined className="cursor-pointer pl-2 pr-2" />
                </div>
              </Popover>
            </div>
          </Header>

          <Content
            style={{
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                padding: "8px 2px",
                textAlign: "start",
                // height: "400px",
              }}
              className={
                menuPath === "/reports/sales-invoice-report" ||
                menuPath === "/reports/b2b-invoices-report" ||
                menuPath === "/reports/hsn-summary-report" ||
                menuPath === "/reports/document-summary-report" ||
                menuPath === "/reports/stock-details-report" ||
                menuPath === "/reports/tax-report" ||
                menuPath === "/reports/customer-wise-tax-report" ||
                menuPath === "/reports/stock-movement-report" ||
                menuPath === "/reports/day-book-report" ||
                menuPath === "/reports/ledger-report" ||
                menuPath === "/reports/stock-summary-report" ||
                menuPath === "/reports/sales-summary-report" ||
                menuPath === "/reports/party-wise-outstanding" ||
                menuPath === "/reports/purchase-summary-report" ||
                menuPath === "/reports/payment-in-report" ||
                menuPath === "/reports/payment-out-report" ||
                menuPath === "/reports/cash-in-report" ||
                menuPath === "/reports/sales-return-report" ||
                menuPath === "/reports/purchase-return-summary-report" ||
                menuPath === "/reports/debit-summary-report" ||
                menuPath === "/reports/credit-summary-report" ||
                menuPath === "/reports/purchase-orders-summary-report" ||
                menuPath === "/reports/quotation-estimate-report" ||
                menuPath === "/reports/expenses-report"
                  ? "content-layout"
                  : menuPath === "/reports-dashboard"
                  ? "content-layout bg-[white] mt-2"
                  : ""
              }
            >
              {props.children}
            </div>
          </Content>
          {/* {menuPath === "/reports/stock-details-report" ||
          menuPath === "/reports/stock-summary-report" ? (
            ""
          ) : ( */}
          <Footer
            style={{
              textAlign: "center",
              position: "sticky",
              top: "4px",
              bottom: 0,
              display: "flex",
              height: "50px",
              background: "#f1f1f1",
              alignItems: "center",
              justifyContent: "space-between",
              fontFamily: "sans-serif",
            }}
          >
            <Typography
              style={{
                fontFamily: "Poppins",
              }}
              className="text-[12px]"
            >
              MBook ©{new Date().getFullYear()}
            </Typography>
            <Typography
              style={{
                fontFamily: "Poppins",
              }}
              className="text-[12px]"
            >
              Created by Mequals Technologies
            </Typography>
          </Footer>
          {/* )} */}
        </Layout>
        <Toaster containerClassName="text-[12px] font-label font-semibold" />
        <FloatButton
          className="w-[50px] h-[50px]"
          type="primary"
          style={{
            margin: "-31px -14px",
          }}
          onClick={() => {
            window.open("https://wa.me/919894998818");
          }}
          icon={<WhatsAppOutlined />}
        />
      </Layout>
    </React.Fragment>
  );
};

LayoutMain.propTypes = {
  children: PropTypes.object,
  location: PropTypes.object,
};
export default withRouter(LayoutMain);
