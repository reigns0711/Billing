/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import MetaTags from "react-meta-tags";
import { Col, Row, Modal, Tooltip, Skeleton, Spin } from "antd";
import {
  DeleteOutlined,
  ArrowLeftOutlined,
  ExclamationCircleOutlined,
  DownloadOutlined,
  PrinterFilled,
} from "@ant-design/icons";
import "./index.css";
import { useHistory } from "react-router";
import PropTypes from "prop-types";
import { isEmpty } from "lodash";
import { useDispatch } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import { loadExpensesList } from "../../store/expenses/actions";
// import html2canvas from "html2canvas";
import { FaRegEdit } from "react-icons/fa";
import { ToWords } from "to-words";
// import jsPDF from "jspdf";
import ReactToPrint from "react-to-print-advanced";
import useMedia from "use-media-antd-query";
import moment from "moment";
import "jspdf-autotable";
import api from "../../helpers";
import { formatAmount } from "../../components/utils";
import html2pdf from "html2pdf.js";

const ExpensesPreview = (props) => {
  const [loading, setLoading] = useState(false);
  const [expensePrint, setExpensePrint] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const dispatch = useDispatch();
  const media = useMedia();
  //organisation id from login response
  const userName = localStorage.getItem("authData");
  const userDetails = localStorage.getItem("organizationDetails");

  const userNameDetails = JSON.parse(userName);
  const userOrganizationDetails = JSON.parse(userDetails);

  const userInfoDetails =
    !isEmpty(userNameDetails) &&
    userNameDetails.user &&
    userNameDetails.user.organizations.length > 0
      ? userNameDetails.user.organizations[0].organizationId
      : "";
  const userOrganisationName = !isEmpty(userNameDetails)
    ? userNameDetails.user.organizations[0].organizationName
    : "";
  const userInfoMobile = !isEmpty(userNameDetails)
    ? userNameDetails.user.mobileNo
    : "";
  const orgList = { organizationId: userInfoDetails };

  const orgAddress =
    userOrganizationDetails !== undefined &&
    userOrganizationDetails.address !== undefined
      ? userOrganizationDetails.address +
        ", " +
        userOrganizationDetails.city +
        ", " +
        userOrganizationDetails.stateName +
        ", " +
        userOrganizationDetails.countryName +
        " - " +
        userOrganizationDetails.pinCode
      : "";

  //Props values from parties home

  const itemList =
    props.location && props.location.state ? props.location.state.data : "";
  // const location = window.location.href;

  const expenseInvoiceData =
    props.location && props.location.state ? props.location.state.data : "";
  const isIGST =
    expenseInvoiceData && expenseInvoiceData.isIGST !== undefined
      ? expenseInvoiceData.isIGST
      : false;

  //api loader
  useEffect(() => {
    dispatch(loadExpensesList(orgList));
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //Reducer state

  const [pageRouting, setPageRouting] = useState(false);
  // const [isDevToolsOpen, setIsDevToolsOpen] = useState(false);
  const history = useHistory();

  //category api integrations
  const [deleteExpenseModal, setExpenseDeleteModal] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  //deletExpense api integrations
  const deleteExpensesInvoice = () => {
    setIsButtonDisabled(true);
    setTimeout(() => {
      setIsButtonDisabled(false);
    }, 4000);
    const itemListData = {
      organizationId: userInfoDetails,
      expenseId: expenseInvoiceData._id,
      deletedBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
    };
    api
      .post("/org/deleteexpense", itemListData)
      .then((res) => {
        toast.error("Expenses deleted successfully");
        dispatch(loadExpensesList(orgList));
        setExpenseDeleteModal(false);
        setTimeout(() => {
          history.push("/expenses");
        }, 1000);
        return res.data;
      })
      .catch((error) => {
        const errorMsg =
          (error &&
            error.response &&
            error.response.data &&
            error.response.data.message) ||
          (error &&
            error.response &&
            error.response.data &&
            error.response.data.error);
        toast.error(errorMsg || "there is an issue while adding prefix");
        return Promise.reject(error);
      });
  };

  //Ledger statement section
  // useEffect(() => {
  //   setLoading(true);
  //   setTimeout(() => {
  //     setLoading(false);
  //   }, 2000);

  //   const detectDevTools = () => {
  //     const threshold = 160; // Adjust based on browser behavior
  //     const widthThreshold = window.outerWidth - window.innerWidth > threshold;
  //     const heightThreshold =
  //       window.outerHeight - window.innerHeight > threshold;

  //     setIsDevToolsOpen(widthThreshold || heightThreshold);
  //   };

  //   const interval = setInterval(detectDevTools, 500); // Check every 500ms
  //   return () => clearInterval(interval);

  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, []);

  const toWords = new ToWords();

  // const [downloadLoading, setDownloadLoading] = useState(false);
  const expenseInvoiceRef = useRef(null);
  //download pdf
  const handleDownloadPDF = async () => {
    const content = expenseInvoiceRef.current;
    // Specify the id of the element you want to convert to PDF
    // setDownloadLoading(true);

    setDownloadLoading(true);
    setTimeout(() => {
      setDownloadLoading(false);
    }, 2000);

    // setTimeout(() => {
    //   html2canvas(content, {
    //     scale: 1.5,
    //     useCORS: true,
    //     logging: false,
    //     willReadFrequently: false, // helps reduce memory load
    //   }).then((canvas) => {
    //     const imgData = canvas.toDataURL("image/png");
    //     const pdf = new jsPDF("p", "mm", "a4");
    //     const imgWidth = 195;
    //     const imgHeight = (canvas.height * imgWidth) / canvas.width;
    //     pdf.addImage(imgData, "PNG", 8, 8, imgWidth, imgHeight);
    //     pdf.save(
    // `${expenseInvoiceData && expenseInvoiceData.partyName}_Expenses_${
    //   expenseInvoiceData && expenseInvoiceData.prefixName !== undefined
    //     ? expenseInvoiceData.prefixName + expenseInvoiceData.expenseNo
    //     : expenseInvoiceData.expenseNo
    // }.pdf`
    //     );
    //     // setDownloadLoading(false);
    //     // Specify the name of the downloaded PDF file
    //   });
    // }, 1200);
    const opt = {
      margin: 5,
      filename: `${
        expenseInvoiceData && expenseInvoiceData.partyName
      }_Expenses_${
        expenseInvoiceData && expenseInvoiceData.prefixName !== undefined
          ? expenseInvoiceData.prefixName + expenseInvoiceData.expenseNo
          : expenseInvoiceData.expenseNo
      }.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(opt).from(content).save();
  };

  const emptyRow =
    "table-activities-purchase-preview-data font-semibold text-[14px]";
  const totalRow =
    expenseInvoiceData.isexpenseWithGST === false
      ? "table-expense-activities-purchase-total-head p-2 text-end text-[12px]"
      : "table-activities-purchase-total-head p-2 text-end text-[12px]";
  const totalText =
    expenseInvoiceData.isexpenseWithGST === false
      ? "text-end table-expense-activities-purchase-head uppercase p-2 font-black text-[12px]"
      : "text-end table-activities-purchase-head uppercase p-2 font-black text-[12px]";
  // const paidTotalRow =
  //   "text-end table-activities-paid-purchase-head uppercase p-2 font-semibold text-[12px]";
  // const paidTotalText =
  //   "table-activities-paid-total-purchase-head p-2 text-end text-[13px]";
  const gstRateRow =
    "capitalize table-activities-purchase-preview-head text-[12px] font-semibold";
  const gstRateFinalRow =
    "capitalize table-sales-invoice-print-total-head text-[12px] font-semibold";

  //Calculate totals
  const calculateTotals = (rows) => {
    let qty = 0;
    let totalAmount = 0;
    let discountPrice = 0;
    let tax = 0;

    rows.forEach((row) => {
      qty += parseFloat(row.qty) || 0;
      discountPrice += parseFloat(row.discountAmount) || 0;
      tax += parseFloat(row.taxableAmount) || 0;
      totalAmount += row.taxableAmount
        ? parseFloat(row.qty * row.priceofItem) + row.taxableAmount
        : parseFloat(row.qty * row.priceofItem) || 0;
    });

    return { qty, totalAmount, discountPrice, tax };
  };

  const [totals, setTotals] = React.useState({
    qty: 0,
    totalAmount: 0,
    discountPrice: 0,
    tax: 0,
  });

  useEffect(() => {
    if (expenseInvoiceData && expenseInvoiceData.expenseItem.length > 0) {
      const total = calculateTotals(expenseInvoiceData.expenseItem);
      setTotals(total);
    }
  }, [expenseInvoiceData]);

  const additionalTotal =
    expenseInvoiceData.additionalAmount !== ""
      ? parseFloat(totals.totalAmount + expenseInvoiceData.additionalAmount)
      : totals.totalAmount;
  const netAmount =
    totals.totalAmount &&
    expenseInvoiceData &&
    expenseInvoiceData.discountAmount !== "" &&
    expenseInvoiceData.additionalAmount !== ""
      ? parseFloat(additionalTotal - expenseInvoiceData.discountAmount)
      : totals.totalAmount &&
        expenseInvoiceData &&
        expenseInvoiceData.discountAmount !== "" &&
        expenseInvoiceData.additionalAmount == ""
      ? parseFloat(totals.totalAmount - expenseInvoiceData.discountAmount)
      : totals.totalAmount &&
        expenseInvoiceData &&
        expenseInvoiceData.discountAmount === "" &&
        expenseInvoiceData.additionalAmount !== ""
      ? parseFloat(additionalTotal)
      : totals.totalAmount;

  const netAmountFinal =
    totals &&
    totals.totalAmount &&
    netAmount &&
    expenseInvoiceData.itemsTotalDiscount !== ""
      ? (Number(netAmount) - Number(expenseInvoiceData.itemsTotalDiscount))
          .toFixed(2)
          .toLocaleString("en-IN")
      : totals &&
        totals.totalAmount &&
        netAmount &&
        expenseInvoiceData.itemsTotalDiscount === ""
      ? parseFloat(netAmount).toFixed(2).toLocaleString("en-IN")
      : totals &&
        totals.totalAmount &&
        expenseInvoiceData.itemsTotalDiscount !== ""
      ? (
          Number(totals.totalAmount) -
          Number(expenseInvoiceData.itemsTotalDiscount)
        )
          .toFixed(2)
          .toLocaleString("en-IN")
      : totals &&
        totals.totalAmount &&
        expenseInvoiceData.itemsTotalDiscount === ""
      ? parseFloat(totals.totalAmount).toFixed(2).toLocaleString("en-IN")
      : 0;
  console.log(netAmountFinal);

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

  //totals
  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Expenses | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid rounded-sm">
        <Col span={24}>
          <Row>
            <Col span={24}>
              <Row>
                <Col
                  span={24}
                  className="bg-[#ffffff] border border-b-1 border-x-0 border-t-0 pb-2"
                >
                  <div
                    className={
                      media === "sm" || media === "xs"
                        ? "font-poppins flex flex-col pl-[20px] pr-[20px] mt-2"
                        : "font-poppins flex justify-between pl-[20px] pr-[20px] mt-2"
                    }
                  >
                    <div className="flex">
                      <ArrowLeftOutlined
                        onClick={() => setPageRouting(true)}
                        className="font-bold text-[18px]"
                      />
                      <h1
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className={
                          media === "sm" || media === "xs"
                            ? "text-[16px] ml-2 mt-1 font-semibold"
                            : "text-[18px] ml-2 mt-1 font-semibold"
                        }
                      >
                        {"Expense invoice "}
                        {expenseInvoiceData &&
                        expenseInvoiceData.prefixName !== undefined
                          ? "#" +
                            expenseInvoiceData.prefixName +
                            expenseInvoiceData.expenseNo
                          : "#" + expenseInvoiceData.expenseNo}
                      </h1>
                      {/* <Badge
                        className={
                          billStatus === 1
                            ? "bg-[#edf6ef] font-semibold rounded-md text-[#49a563] h-[30px] mt-1 p-2 ml-4"
                            : billStatus === 3
                            ? "bg-[#ebc951e0] font-semibold rounded-md text-[white] h-[30px] mt-1 p-2 ml-4"
                            : "bg-[#f1e7e9] font-semibold rounded-md text-[#d01717] h-[30px] mt-1 p-2 ml-4"
                        }
                      >
                        {billStatusName}
                      </Badge> */}
                    </div>

                    <div
                      className={
                        media === "sm" || media === "xs" ? "flex mt-2" : "flex"
                      }
                    >
                      <Tooltip
                        title="Edit Expense invoice"
                        placement="left"
                        rootClassName="text-[10px]"
                      >
                        <div
                          onClick={() => {
                            history.push({
                              pathname: "/create-expenses",
                              state: {
                                expenseInvoiceData: expenseInvoiceData
                                  ? expenseInvoiceData
                                  : "",
                                organizationId: userInfoDetails,
                                userId:
                                  !isEmpty(userNameDetails) &&
                                  userNameDetails.user._id,
                                itemList: itemList,
                              },
                            });
                          }}
                          className="border flex rounded-md justify-between  pl-3 pr-1 pt-1 pb-1 ml-3  cursor-pointer"
                        >
                          <FaRegEdit className="text-[18px]" />
                          {media === "sm" || media === "xs" ? (
                            <p
                              style={{
                                fontFamily: "Poppins",
                                paddingLeft: "2px",
                              }}
                              onClick={() => {
                                history.push({
                                  pathname: "/create-expenses",
                                  state: {
                                    expenseData: expenseInvoiceData
                                      ? expenseInvoiceData
                                      : "",
                                    organizationId: userInfoDetails,
                                    // userId: userId,
                                    itemList: itemList,
                                  },
                                });
                              }}
                            >
                              Edit
                            </p>
                          ) : (
                            ""
                          )}
                        </div>
                      </Tooltip>
                      <Tooltip
                        title="Delete This Purchase"
                        placement="bottom"
                        rootClassName="text-[10px]"
                      >
                        <div
                          onClick={() => setExpenseDeleteModal(true)}
                          className="border border-1 flex border-red-200 text-[red] rounded-md ml-3 pl-3 pr-3 pt-1 pb-1 cursor-pointer"
                        >
                          <DeleteOutlined />
                          {media === "sm" || media === "xs" ? (
                            <p
                              style={{
                                fontFamily: "Poppins",
                                paddingLeft: "4px",
                              }}
                            >
                              Delete
                            </p>
                          ) : (
                            ""
                          )}
                        </div>
                      </Tooltip>
                    </div>
                  </div>
                </Col>

                <Col span={24} className="pl-4 pt-4 pb-4 pr-1 bg-[#ffffff]">
                  <Row>
                    <Col span={20}>
                      <Row>
                        <Col md={8} lg={6} sm={24} xs={24} className="pr-3">
                          {loading ? (
                            <Skeleton.Input className="w-[100%]"></Skeleton.Input>
                          ) : (
                            <div
                              style={{
                                fontFamily: "Poppins",
                              }}
                              onClick={handleDownloadPDF}
                              className="cursor-pointer flex border flex justify-center pt-2 pb-2 pl-2 pr-4 rounded-md border-1 track-wider text-start lg:text-center xl:text-center"
                            >
                              {downloadLoading ? (
                                <p className="flex">
                                  <Spin className="mr-2" /> Downloading
                                </p>
                              ) : (
                                <div className="flex">
                                  <DownloadOutlined className="text-[16px] mr-3" />{" "}
                                  Download
                                </div>
                              )}
                            </div>
                          )}
                        </Col>
                        <Col
                          md={8}
                          lg={6}
                          sm={24}
                          xs={24}
                          className={
                            media === "xs" || media === "sm"
                              ? "pr-3 mt-2"
                              : "pr-3"
                          }
                        >
                          {loading ? (
                            <Skeleton.Input className="w-[100%]"></Skeleton.Input>
                          ) : (
                            <div
                              className="cursor-pointer w-[100%]"
                              onClick={() => {
                                setExpensePrint(true);
                                setTimeout(() => {
                                  setExpensePrint(false);
                                }, 4000);
                              }}
                            >
                              <ReactToPrint
                                documentTitle={`${
                                  expenseInvoiceData &&
                                  expenseInvoiceData.vendorName
                                }_Purchase_${
                                  expenseInvoiceData &&
                                  expenseInvoiceData.prefixName !== undefined
                                    ? expenseInvoiceData.prefixName +
                                      expenseInvoiceData.purchaseinvoiceNo
                                    : expenseInvoiceData.purchaseinvoiceNo
                                }.pdf`}
                                pageStyle="@page { size: A4; margin: 5mm }" // Optional custom print styles */}
                                trigger={() => (
                                  <div
                                    style={{
                                      fontFamily: "Poppins",
                                    }}
                                    className=" track-wider flex border justify-center pt-2 pb-2 pl-2 pr-4 rounded-md border-1 text-start lg:text-center xl:text-center"
                                  >
                                    {expensePrint ? (
                                      <p className="flex">
                                        <Spin className="mr-2" /> Loading
                                      </p>
                                    ) : (
                                      <div className="flex">
                                        <PrinterFilled className="cursor-pointer text-[16px] mr-3" />
                                        Print Receipt
                                      </div>
                                    )}
                                  </div>
                                )}
                                delay={1500}
                                content={() => expenseInvoiceRef.current}
                              />
                            </div>
                          )}
                        </Col>
                      </Row>
                    </Col>
                  </Row>
                </Col>

                <Col
                  md={24}
                  lg={24}
                  sm={24}
                  xs={24}
                  xl={24}
                  xxl={24}
                  className={
                    windowDimensions.height >= 600 &&
                    windowDimensions.height < 700
                      ? "add-purchase-main-tab-preview-device"
                      : windowDimensions.height >= 700 &&
                        windowDimensions.height < 800
                      ? "add-purchase-main-large-device"
                      : windowDimensions.height >= 800 &&
                        windowDimensions.height < 900
                      ? "add-purchase-main-extra-large-device"
                      : windowDimensions.height > 900 &&
                        windowDimensions.height < 1000
                      ? "add-purchase-main-extra-extra-large-device"
                      : windowDimensions.height > 1000
                      ? "add-purchase-main-extra-infinite-device"
                      : "add-purchase-invoice-preview-small-main"
                  }
                >
                  <Row className="flex mt-3 mb-3">
                    <Col
                      md={24}
                      lg={24}
                      sm={24}
                      xs={24}
                      xl={24}
                      xxl={24}
                      className="mb-4 pb-6"
                    >
                      <div className={"rounded-md pb-3 mb-3 bg-[#e5e5e5]"}>
                        <Row className="flex justify-center">
                          <Col
                            md={16}
                            sm={24}
                            xs={24}
                            xxl={14}
                            xl={14}
                            lg={16}
                            className={
                              downloadLoading
                                ? "pl-8 pr-16 pt-4 pb-4 border-solid rounded-sm bg-[#ffffff]"
                                : "pl-8 pr-8 pt-4 pb-4 border-solid rounded-sm bg-[#ffffff]"
                            }
                          >
                            <Row ref={expenseInvoiceRef}>
                              <Col
                                md={24}
                                sm={24}
                                xs={24}
                                xxl={24}
                                xl={24}
                                lg={24}
                                className={downloadLoading ? "" : "mt-2"}
                              >
                                <h1 className="text-[14px] font-semibold uppercase mb-2 party-label">
                                  Expenses Estimate
                                </h1>
                              </Col>
                              <Col
                                style={{
                                  border: "1.5px solid black",
                                }}
                                md={24}
                                sm={24}
                                xs={24}
                                xxl={24}
                                xl={24}
                                lg={24}
                                className={"rounded-sm bg-[#ffffff]"}
                              >
                                <Row>
                                  <Col
                                    md={24}
                                    sm={24}
                                    xs={24}
                                    xxl={24}
                                    xl={24}
                                    lg={24}
                                  >
                                    <Row>
                                      <Col
                                        style={{
                                          borderRight: "1.5px solid black",
                                          width: expensePrint ? "50%" : "50%",
                                        }}
                                        className="pl-3 pt-3 pb-2 pr-3"
                                      >
                                        {" "}
                                        <div
                                          style={{
                                            fontFamily: "Poppins",
                                          }}
                                          className="w-[100%]"
                                        >
                                          <p className="party-label">
                                            <p className="text-[16px] uppercase font-semibold">
                                              {userOrganisationName
                                                ? userOrganisationName
                                                : ""}
                                            </p>
                                          </p>
                                          <p className="party-label flex">
                                            <p className="text-[12px] font-black mr-2">
                                              Mobile:
                                            </p>
                                            <p className="text-[12px]">
                                              {expenseInvoiceData &&
                                              userInfoMobile
                                                ? userInfoMobile
                                                : ""}
                                            </p>
                                          </p>
                                          <p className="party-label flex">
                                            <p className="text-[12px] font-black mr-2">
                                              Address:
                                              <span className="ml-1 font-medium capitalize">
                                                {orgAddress &&
                                                orgAddress !== undefined
                                                  ? orgAddress
                                                  : ""}
                                              </span>
                                            </p>
                                          </p>
                                        </div>
                                      </Col>
                                      <Col
                                        style={{
                                          // borderBottom: expensePrint
                                          //   ? "1.5px solid black"
                                          //   : "",
                                          width: expensePrint ? "50%" : "50%",
                                        }}
                                      >
                                        <Row className="w-[100%] flex justify-between pl-5 pr-5 pt-4 pb-4">
                                          <div className="w-[50%]">
                                            <h1 className="purchase-label text-[13px] font-semibold mr-3">
                                              Expense No:
                                            </h1>
                                            <p className="mt-[1px] text-[13px] purchase-label">
                                              {expenseInvoiceData &&
                                              expenseInvoiceData.prefixName !==
                                                "" &&
                                              expenseInvoiceData.undefined
                                                ? "#" +
                                                  expenseInvoiceData.prefixName +
                                                  expenseInvoiceData.expenseNo
                                                : "#" +
                                                  expenseInvoiceData.expenseNo}
                                            </p>
                                          </div>
                                          <div className="w-[50%]">
                                            <h1 className="purchase-label text-[13px] font-semibold mr-3">
                                              Expense Date:
                                            </h1>
                                            <p className="mt-[1px] text-[13px] purchase-label">
                                              {expenseInvoiceData
                                                ? moment(
                                                    expenseInvoiceData.expenseDate
                                                  ).format("DD/MM/YYYY")
                                                : ""}
                                            </p>
                                          </div>
                                        </Row>
                                      </Col>
                                    </Row>
                                  </Col>

                                  <Col
                                    md={24}
                                    sm={24}
                                    lg={24}
                                    xl={24}
                                    xxl={24}
                                    xs={24}
                                    style={{
                                      borderTop: "1.5px solid black",
                                      borderLeft: "none",
                                      borderRight: "none",
                                      borderBottom: "1.5px solid black",
                                    }}
                                  >
                                    <div className="p-2">
                                      <h1 className="purchase-label text-[12px] font-darkgray mr-3 uppercase">
                                        Bill From
                                      </h1>
                                      <p className="mt-[1px] text-[14px] uppercase purchase-label font-semibold">
                                        {expenseInvoiceData
                                          ? expenseInvoiceData.partyName
                                          : ""}
                                      </p>
                                      {/* <p className="mt-[1px] text-[12px] purchase-label">
                                        Address:{" "}
                                        {purchaseInvoiceVendorAddress
                                          ? purchaseInvoiceVendorAddress.address1 +
                                            ", " +
                                            purchaseInvoiceVendorAddress.city +
                                            ", " +
                                            purchaseInvoiceVendorAddress.stateName +
                                            " - " +
                                            purchaseInvoiceVendorAddress.pincode
                                          : ""}
                                      </p> */}
                                      {/* <div className="flex">
                                        <p className="mt-[1px] mr-3 text-[12px] purchase-label">
                                          GSTIN:{" "}
                                          
                                        </p>
                                        <p className="mt-[1px] text-[12px] purchase-label">
                                          State:{" "}
                                          {purchaseInvoiceVendorAddress &&
                                          purchaseInvoiceVendorAddress.stateName
                                            ? purchaseInvoiceVendorAddress.stateName
                                            : ""}
                                        </p>
                                      </div> */}
                                    </div>
                                  </Col>

                                  {/* PO statement */}
                                  <Col
                                    span={24}
                                    className="w-[100%]"
                                    style={{
                                      borderTop: expensePrint
                                        ? "1.5px solid black"
                                        : "",
                                    }}
                                  >
                                    <table className="table-purchase-preview-serial table-responsive">
                                      <thead>
                                        <tr className="table-activities-head-main">
                                          <th className="w-[5%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            S.No
                                          </th>
                                          <th className="w-[27%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Item Name
                                          </th>
                                          <th className="w-[10%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Qty
                                          </th>
                                          <th className="w-[13%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Rate
                                          </th>
                                          {expenseInvoiceData.isexpenseWithGST ===
                                          true ? (
                                            <th className="w-[12%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                              Discount
                                            </th>
                                          ) : (
                                            ""
                                          )}
                                          {expenseInvoiceData.isexpenseWithGST ===
                                          true ? (
                                            <th className="w-[13%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                              Tax
                                            </th>
                                          ) : (
                                            ""
                                          )}

                                          <th className="w-[20%] uppercase text-end table-sales-invoice-print-main-head text-[12px] font-semibold">
                                            Amount
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody className="mb-8">
                                        {expenseInvoiceData &&
                                        expenseInvoiceData.expenseItem &&
                                        expenseInvoiceData.expenseItem.length >
                                          0
                                          ? expenseInvoiceData.expenseItem.map(
                                              (data, index) => {
                                                const priceOfItemValue =
                                                  parseFloat(
                                                    data.qty * data.priceofItem
                                                  );
                                                const totalAmount =
                                                  data.discountAmount ===
                                                    undefined ||
                                                  data.discountAmount === ""
                                                    ? priceOfItemValue
                                                    : parseFloat(
                                                        priceOfItemValue -
                                                          data.discountAmount
                                                      );

                                                const taxableTotalAmount =
                                                  data.priceofItem &&
                                                  data.taxableAmount !==
                                                    undefined
                                                    ? parseFloat(
                                                        totalAmount +
                                                          data.taxableAmount
                                                      )
                                                    : totalAmount;
                                                return (
                                                  <tr
                                                    key={index}
                                                    className={
                                                      "w-[100%] table-purchase-invoice-preview-row"
                                                    }
                                                  >
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "table-activities-main-purchase-preview-data text-[12px] pr-3 pl-1"
                                                          : "table-activities-main-purchase-preview-data text-[13px]"
                                                      }
                                                    >
                                                      {index + 1}
                                                    </td>
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "table-activities-main-purchase-preview-data text-[12px] pr-3 pl-1"
                                                          : "table-activities-main-purchase-preview-data text-[13px]"
                                                      }
                                                    >
                                                      <p className="text-[black] text-start">
                                                        {data.expenseItemName}
                                                      </p>
                                                    </td>
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "text-[black] table-activities-main-purchase-preview-data text-[11px] pr-3 pl-1 text-end"
                                                          : "text-[black] table-activities-main-purchase-preview-data text-[12px] text-end"
                                                      }
                                                    >
                                                      {data.qty
                                                        ? data.qty + " PCS"
                                                        : 0 + " PCS"}
                                                    </td>

                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "text-[black] table-activities-main-purchase-preview-data text-[11px] pr-3 pl-1 text-end"
                                                          : "text-[black] table-activities-main-purchase-preview-data text-[12px] text-end"
                                                      }
                                                    >
                                                      {data &&
                                                      (data.priceofItem !=
                                                        null ||
                                                        data.priceofItem !=
                                                          undefined)
                                                        ? formatAmount(
                                                            parseFloat(
                                                              data.priceofItem
                                                            )
                                                          )
                                                        : // ? data.priceofItem.toLocaleString(
                                                          //     "en-IN"
                                                          //   )
                                                          ""}
                                                    </td>
                                                    {expenseInvoiceData.isexpenseWithGST ===
                                                    true ? (
                                                      <td
                                                        className={
                                                          downloadLoading
                                                            ? "table-activities-main-purchase-preview-data text-[11px] pr-3 pl-1 text-end"
                                                            : "table-activities-main-purchase-preview-data text-[12px] text-end"
                                                        }
                                                      >
                                                        <p className="text-[black] mt-1">
                                                          {" "}
                                                          {data &&
                                                          (data.discountAmount !=
                                                            null ||
                                                            data.discountAmount !=
                                                              undefined)
                                                            ? formatAmount(
                                                                parseFloat(
                                                                  data.discountAmount
                                                                )
                                                              )
                                                            : // ? data.discount.toLocaleString(
                                                              //     "en-IN"
                                                              //   )
                                                              ""}
                                                        </p>
                                                        <p className="text-[11px] text-[#5a5a5a]">
                                                          (
                                                          {data.discountPercentage !==
                                                          ""
                                                            ? data.discountPercentage +
                                                              "%"
                                                            : "0%"}
                                                          )
                                                        </p>
                                                      </td>
                                                    ) : (
                                                      ""
                                                    )}
                                                    {expenseInvoiceData.isexpenseWithGST ===
                                                    true ? (
                                                      <td
                                                        className={
                                                          downloadLoading
                                                            ? "table-activities-main-purchase-preview-data text-[11px] pr-3 pl-1 text-end"
                                                            : "table-activities-main-purchase-preview-data text-[12px] text-end"
                                                        }
                                                      >
                                                        <p className="mt-1 text-[black] ">
                                                          {data &&
                                                          (data.taxableAmount !=
                                                            null ||
                                                            data.taxableAmount !=
                                                              undefined)
                                                            ? formatAmount(
                                                                parseFloat(
                                                                  data.taxableAmount
                                                                )
                                                              )
                                                            : // ? data.tax.toLocaleString(
                                                              //     "en-IN"
                                                              //   )
                                                              ""}
                                                        </p>

                                                        <p className="text-[11px] text-[#5a5a5a]">
                                                          ({" "}
                                                          {data.taxablePercentage !==
                                                            "" &&
                                                          data.taxablePercentage !==
                                                            null
                                                            ? data.taxablePercentage +
                                                              "%"
                                                            : "0%"}
                                                          )
                                                        </p>
                                                      </td>
                                                    ) : (
                                                      ""
                                                    )}
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "text-[black] table-purchase-main-preview-items-print-data  text-[11px] pr-3 pl-1 text-end"
                                                          : "text-[black] table-purchase-main-preview-items-print-data  text-[12px] text-end"
                                                      }
                                                    >
                                                      {data &&
                                                      (taxableTotalAmount !=
                                                        null ||
                                                        taxableTotalAmount !=
                                                          undefined)
                                                        ? formatAmount(
                                                            parseFloat(
                                                              taxableTotalAmount
                                                            )
                                                          )
                                                        : // ? data.amount.toLocaleString(
                                                          //     "en-IN"
                                                          //   )
                                                          ""}
                                                    </td>
                                                  </tr>
                                                );
                                              }
                                            )
                                          : ""}
                                        {/* // Fill empty rows if less than 10 */}
                                        {Array.from({
                                          length:
                                            10 -
                                              expenseInvoiceData?.expenseItem
                                                ?.length || 0,
                                        }).map((_, i) => (
                                          <tr
                                            key={`empty-${i}`}
                                            style={{
                                              height:
                                                expenseInvoiceData?.expenseItem
                                                  ?.length === 1 &&
                                                expenseInvoiceData.isexpenseWithGST ===
                                                  false
                                                  ? "38px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                      1 && expensePrint == true
                                                  ? "57px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                      2 && expensePrint == true
                                                  ? "48px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                      3 && expensePrint == true
                                                  ? "37px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                      4 && expensePrint == true
                                                  ? "30px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                      5 && expensePrint == true
                                                  ? "28px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                      6 && expensePrint == true
                                                  ? "26px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                      7 && expensePrint == true
                                                  ? "24px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                      8 && expensePrint == true
                                                  ? "22px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                      9 && expensePrint == true
                                                  ? "20px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length >=
                                                      10 && expensePrint == true
                                                  ? "18px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                    1
                                                  ? "57px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                    2
                                                  ? "48px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                    3
                                                  ? "37px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                    4
                                                  ? "30px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                    5
                                                  ? "28px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                    6
                                                  ? "26px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                    7
                                                  ? "24px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                    8
                                                  ? "22px"
                                                  : expenseInvoiceData
                                                      ?.expenseItem?.length ===
                                                    9
                                                  ? "20px"
                                                  : "13px",
                                            }}
                                          >
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                            {expenseInvoiceData.isexpenseWithGST ===
                                            true ? (
                                              <td className={emptyRow}>{""}</td>
                                            ) : (
                                              ""
                                            )}
                                            {expenseInvoiceData.isexpenseWithGST ===
                                            true ? (
                                              <td className={emptyRow}>{""}</td>
                                            ) : (
                                              ""
                                            )}
                                            <td className={emptyRow}>{""}</td>
                                          </tr>
                                        ))}

                                        {expenseInvoiceData &&
                                        expenseInvoiceData.discountAmount >
                                          0 ? (
                                          <tr
                                            style={{
                                              // borderTop: "1.5px solid black",

                                              borderRight: "none",
                                            }}
                                            className="font-semibold"
                                          >
                                            <td className="table-activities-purchase-preview-data font-normal text-[13px]">
                                              {""}
                                            </td>
                                            <td
                                              style={{
                                                fontStyle: "italic",
                                              }}
                                              className={
                                                downloadLoading
                                                  ? "text-end table-activities-purchase-preview-data font-normal text-[11px]"
                                                  : "text-end table-activities-purchase-preview-data font-normal text-[12px]"
                                              }
                                            >
                                              Discount
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data font-normal text-[13px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data font-normal text-[13px]">
                                              {"-"}
                                            </td>
                                            {expenseInvoiceData.isexpenseWithGST ===
                                            true ? (
                                              <td className="text-end table-activities-purchase-preview-data font-normal text-[13px]">
                                                {"-"}
                                              </td>
                                            ) : (
                                              ""
                                            )}
                                            {expenseInvoiceData.isexpenseWithGST ===
                                            true ? (
                                              <td className="text-end table-activities-purchase-preview-data font-normal text-[13px]">
                                                {"-"}
                                              </td>
                                            ) : (
                                              ""
                                            )}
                                            <td
                                              className={
                                                downloadLoading
                                                  ? "text-end table-purchase-invoice-print-preview-head font-normal text-[11px]"
                                                  : "text-end table-purchase-invoice-print-preview-head font-normal text-[13px]"
                                              }
                                            >
                                              <p className="">
                                                {expenseInvoiceData &&
                                                expenseInvoiceData.discountAmount >
                                                  0
                                                  ? "- ₹ " +
                                                    formatAmount(
                                                      parseFloat(
                                                        expenseInvoiceData.discountAmount
                                                      )
                                                    )
                                                  : "- ₹ 0.00"}
                                              </p>
                                            </td>
                                          </tr>
                                        ) : (
                                          ""
                                        )}
                                        {expenseInvoiceData &&
                                        expenseInvoiceData.additionalCharges &&
                                        expenseInvoiceData.additionalCharges
                                          .length > 0 ? (
                                          <tr
                                            style={{
                                              // borderTop: "1.5px solid black",

                                              borderRight: "none",
                                            }}
                                            className="font-semibold"
                                          >
                                            <td className="table-activities-purchase-preview-data font-normal text-[11px]">
                                              {""}
                                            </td>
                                            <td
                                              style={{
                                                fontStyle: "italic",
                                              }}
                                              className={
                                                downloadLoading
                                                  ? "text-end table-activities-purchase-preview-data font-normal text-[11px]"
                                                  : "text-end table-activities-purchase-preview-data font-normal text-[12px]"
                                              }
                                            >
                                              Additonal Charges
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            {expenseInvoiceData.isexpenseWithGST ===
                                            true ? (
                                              <td className="text-end table-activities-purchase-preview-data font-normal text-[11px]">
                                                {"-"}
                                              </td>
                                            ) : (
                                              ""
                                            )}
                                            {expenseInvoiceData.isexpenseWithGST ===
                                            true ? (
                                              <td className="text-end table-activities-purchase-preview-data font-normal text-[11px]">
                                                {"-"}
                                              </td>
                                            ) : (
                                              ""
                                            )}
                                            <td
                                              className={
                                                downloadLoading
                                                  ? "text-end table-purchase-invoice-print-preview-head font-normal text-[11px]"
                                                  : "text-end table-purchase-invoice-print-preview-head font-normal text-[13px]"
                                              }
                                            >
                                              <p className="ml-1">
                                                {expenseInvoiceData &&
                                                expenseInvoiceData.additionalCharges &&
                                                expenseInvoiceData
                                                  .additionalCharges.length > 0
                                                  ? "₹ " +
                                                    expenseInvoiceData.additionalCharges[0].chargeAmount.toLocaleString(
                                                      "en-IN"
                                                    )
                                                  : "₹ " + 0}
                                              </p>
                                            </td>
                                          </tr>
                                        ) : (
                                          ""
                                        )}

                                        <tr
                                          style={{
                                            borderTop: "1.5px solid black",
                                            borderBottom:
                                              expenseInvoiceData.isexpenseWithGST ===
                                              true
                                                ? "1.5px solid black"
                                                : "",
                                            backgroundColor: "#e7e7e7",
                                          }}
                                          className="font-semibold mt-[100px]"
                                        >
                                          <td
                                            className={
                                              expenseInvoiceData.isexpenseWithGST ===
                                              false
                                                ? "uppercase table-expense-activities-purchase-head p-2 font-semibold text-[14px]"
                                                : "uppercase table-activities-purchase-head p-2 font-semibold text-[14px]"
                                            }
                                            // colSpan={2}
                                          >
                                            {""}
                                          </td>
                                          <td className={totalText} colSpan={1}>
                                            {"Total"}
                                          </td>
                                          <td className={totalRow}>
                                            <div className="flex justify-end">
                                              <p
                                                style={{
                                                  fontFamily: "Poppins",
                                                }}
                                                className="ml-1 font-black mt-[1px]"
                                              >
                                                {totals.qty}
                                              </p>
                                            </div>
                                          </td>
                                          <td className={totalText}></td>
                                          {expenseInvoiceData.isexpenseWithGST ===
                                          true ? (
                                            <td className={totalRow}>
                                              {" "}
                                              <div className="flex justify-end">
                                                <p>₹</p>
                                                <p
                                                  style={{
                                                    fontFamily: "Poppins",
                                                  }}
                                                  className="ml-1 font-black mt-[1px]"
                                                >
                                                  {totals &&
                                                  totals.discountPrice
                                                    ? parseFloat(
                                                        totals.discountPrice
                                                      ).toFixed(2)
                                                    : "0.00"}
                                                </p>
                                              </div>
                                            </td>
                                          ) : (
                                            ""
                                          )}
                                          {expenseInvoiceData.isexpenseWithGST ===
                                          true ? (
                                            <td className={totalRow}>
                                              <div className="flex justify-end">
                                                <p>₹</p>
                                                <p
                                                  style={{
                                                    fontFamily: "Poppins",
                                                  }}
                                                  className="ml-1 font-black mt-[1px]"
                                                >
                                                  {totals && totals.tax
                                                    ? formatAmount(
                                                        parseFloat(totals.tax)
                                                      )
                                                    : 0}
                                                </p>
                                              </div>
                                            </td>
                                          ) : (
                                            ""
                                          )}
                                          <td
                                            className={
                                              downloadLoading
                                                ? "table-expense-invoice-print-total-head p-1 text-end text-[11px]"
                                                : "table-expense-invoice-print-total-head p-2 text-end text-[12px]"
                                            }
                                          >
                                            <div className="flex justify-end">
                                              <p>₹</p>
                                              <p
                                                style={{
                                                  fontFamily: "Poppins",
                                                }}
                                                className="ml-1 font-black mt-[1px]"
                                              >
                                                {expenseInvoiceData &&
                                                expenseInvoiceData.totalAmount
                                                  ? formatAmount(
                                                      parseFloat(
                                                        expenseInvoiceData.totalAmount
                                                      )
                                                    )
                                                  : "0.00"}
                                              </p>
                                            </div>
                                          </td>
                                        </tr>
                                        {/* <tr
                                          style={{
                                            borderTop: "1.5px solid black",
                                            // borderBottom: "1.5px solid black",
                                          }}
                                          className="font-semibold"
                                        >
                                          <td
                                            className="uppercase table-activities-paid-purchase-head p-2 font-semibold text-[14px]"
                                            colSpan={1}
                                          >
                                            {""}
                                          </td>
                                          <td
                                            className={paidTotalRow}
                                            colSpan={1}
                                          >
                                            {"Paid Amount"}
                                          </td>
                                          <td className={paidTotalRow}></td>
                                          <td className={paidTotalRow}></td>

                                          <td className="table-activities-paid-purchase-head p-2 text-end"></td>
                                          {expenseInvoiceData.isexpenseWithGST ===
                                          true ? (
                                            <td className="table-activities-paid-purchase-head p-2 text-end"></td>
                                          ) : (
                                            ""
                                          )}
                                          {expenseInvoiceData.isexpenseWithGST ===
                                          true ? (
                                            <td className={paidTotalText}>
                                              <div className="flex justify-end">
                                                <p>₹</p>
                                                <p
                                                  style={{
                                                    fontFamily: "Poppins",
                                                  }}
                                                  className="mt-[1px] ml-1 font-black"
                                                >
                                                  {expenseInvoiceData &&
                                                  expenseInvoiceData.amountreceived
                                                    ? parseFloat(
                                                        expenseInvoiceData.amountreceived
                                                      ).toFixed(2)
                                                    : "0.00"}
                                                </p>
                                              </div>
                                            </td>
                                          ) : (
                                            ""
                                          )}
                                        </tr> */}
                                      </tbody>
                                    </table>
                                  </Col>
                                </Row>
                              </Col>
                              {expenseInvoiceData.isexpenseWithGST === true ? (
                                <Col
                                  md={24}
                                  sm={24}
                                  xs={24}
                                  xxl={24}
                                  xl={24}
                                  lg={24}
                                  style={{
                                    border: "1.5px solid black",
                                  }}
                                  className="mt-2"
                                >
                                  <table className="table-purchase-preview-serial table-responsive">
                                    <thead>
                                      <tr className="table-activities-preview-head-main">
                                        <th
                                          colspan="1"
                                          className={
                                            downloadLoading
                                              ? "w-[5%] text-[black] uppercase table-activities-purchase-head p-1 text-[11px] font-semibold"
                                              : "w-[5%] text-[black] uppercase table-activities-purchase-head text-[12px] font-semibold"
                                          }
                                        >
                                          HSN/SAC
                                        </th>
                                        <th
                                          colspan="1"
                                          className={
                                            downloadLoading
                                              ? "w-[15%] text-[black] capitalize table-activities-purchase-head p-1 text-[11px] font-semibold"
                                              : "w-[15%] text-[black] capitalize table-activities-purchase-head text-[12px] font-semibold"
                                          }
                                        >
                                          Taxable Value
                                        </th>
                                        {isIGST === true ? (
                                          <th
                                            colspan="2"
                                            className={
                                              downloadLoading
                                                ? "w-[13%] table-activities-purchase-preview-head text-[11px] p-1 font-semibold"
                                                : "w-[13%] table-activities-purchase-preview-head text-[12px] p-2 font-semibold"
                                            }
                                          >
                                            IGST
                                          </th>
                                        ) : (
                                          <th
                                            colspan="2"
                                            className={
                                              downloadLoading
                                                ? "w-[13%] table-activities-purchase-preview-head text-[11px] p-1 font-semibold"
                                                : "w-[13%] table-activities-purchase-preview-head text-[12px] p-2 font-semibold"
                                            }
                                          >
                                            CGST
                                          </th>
                                        )}
                                        {isIGST === true ? (
                                          ""
                                        ) : (
                                          <th
                                            colspan="2"
                                            className={
                                              downloadLoading
                                                ? "w-[17%] table-activities-purchase-preview-head text-[11px] p-1 font-semibold"
                                                : "w-[17%] table-activities-purchase-preview-head text-[12px] p-2 font-semibold"
                                            }
                                          >
                                            SGST
                                          </th>
                                        )}
                                        <th
                                          colspan="1"
                                          className={
                                            downloadLoading
                                              ? "w-[20%] capitalize table-sales-invoice-print-total-head p-1 text-[11px] font-semibold"
                                              : "w-[20%] capitalize table-sales-invoice-print-total-head text-[12px] font-semibold"
                                          }
                                        >
                                          Total Tax Amount
                                        </th>
                                      </tr>
                                      <tr className="table-activities-preview-head-main">
                                        <th className={gstRateRow}>{""}</th>
                                        <th className={gstRateRow}>{""}</th>
                                        <th className={gstRateRow}>Rate</th>
                                        <th className={gstRateRow}>Amount</th>
                                        {isIGST === true ? (
                                          ""
                                        ) : (
                                          <th className={gstRateRow}>Rate</th>
                                        )}
                                        {isIGST === true ? (
                                          ""
                                        ) : (
                                          <th className={gstRateRow}>Amount</th>
                                        )}
                                        <th className={gstRateFinalRow}>
                                          {""}
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {expenseInvoiceData &&
                                      expenseInvoiceData.expenseItem &&
                                      expenseInvoiceData.expenseItem.length >
                                        0 &&
                                      isIGST === true
                                        ? expenseInvoiceData.expenseItem.map(
                                            (data, index) => {
                                              const taxableValue =
                                                data.discountAmount !== "" &&
                                                data.discountAmount > 0
                                                  ? formatAmount(
                                                      parseFloat(
                                                        data.priceofItem -
                                                          data.discountAmount
                                                      )
                                                    )
                                                  : formatAmount(
                                                      parseFloat(
                                                        data.priceofItem
                                                      )
                                                    );
                                              const taxPercentage =
                                                data.taxablePercentage !== ""
                                                  ? parseFloat(
                                                      data.taxablePercentage
                                                    )
                                                  : 0;
                                              const taxPercentageValue =
                                                data.taxableAmount !== ""
                                                  ? formatAmount(
                                                      parseFloat(
                                                        data.taxableAmount
                                                      )
                                                    )
                                                  : 0;
                                              const totalTaxValue =
                                                data.taxableAmount !== ""
                                                  ? formatAmount(
                                                      parseFloat(
                                                        data.taxableAmount
                                                      )
                                                    )
                                                  : 0;
                                              return (
                                                <tr
                                                  key={index}
                                                  className={
                                                    "table-purchase-invoice-preview-row"
                                                  }
                                                >
                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-activities-purchase-invoice-tax-preview-data text-[12px] pr-3 pl-1"
                                                        : "table-activities-purchase-invoice-tax-preview-data text-[12px] p-1"
                                                    }
                                                  >
                                                    {data.hsnCode
                                                      ? data.hsnCode
                                                      : ""}
                                                  </td>
                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-activities-purchase-invoice-tax-preview-data text-[12px] pr-3 pl-1 text-end"
                                                        : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                    }
                                                  >
                                                    {taxableValue}
                                                  </td>
                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-activities-purchase-invoice-tax-preview-data text-[12px] pr-3 pl-1 text-end"
                                                        : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                    }
                                                  >
                                                    {taxPercentage
                                                      ? taxPercentage + " %"
                                                      : 0 + " %"}
                                                  </td>

                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-activities-purchase-invoice-tax-preview-data text-[12px] pr-3 pl-1 text-end"
                                                        : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                    }
                                                  >
                                                    {taxPercentageValue
                                                      ? taxPercentageValue
                                                      : 0}
                                                  </td>
                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-purchase-preview-print-data text-[12px] pr-3 pl-1 text-end"
                                                        : "table-purchase-preview-print-data text-[12px] text-end"
                                                    }
                                                  >
                                                    <div className="flex justify-end">
                                                      <p className="ml-1">
                                                        ₹{" "}
                                                        <span
                                                          style={{
                                                            fontFamily:
                                                              "Poppins",
                                                          }}
                                                        >
                                                          {" "}
                                                          {totalTaxValue
                                                            ? totalTaxValue
                                                            : 0}
                                                        </span>
                                                      </p>
                                                    </div>
                                                  </td>
                                                </tr>
                                              );
                                            }
                                          )
                                        : expenseInvoiceData &&
                                          expenseInvoiceData.expenseItem &&
                                          expenseInvoiceData.expenseItem
                                            .length > 0 &&
                                          isIGST === false
                                        ? expenseInvoiceData.expenseItem.map(
                                            (data, index) => {
                                              const taxableValue =
                                                data.discountAmount !== "" &&
                                                data.discountAmount > 0
                                                  ? formatAmount(
                                                      parseFloat(
                                                        data.priceofItem -
                                                          data.discountAmount
                                                      )
                                                    )
                                                  : formatAmount(
                                                      parseFloat(
                                                        data.priceofItem
                                                      )
                                                    );
                                              const taxPercentage =
                                                data.taxablePercentage !== ""
                                                  ? parseFloat(
                                                      data.taxablePercentage / 2
                                                    )
                                                  : 0;
                                              const taxPercentageValue =
                                                data.taxableAmount !== ""
                                                  ? formatAmount(
                                                      parseFloat(
                                                        data.taxableAmount / 2
                                                      )
                                                    )
                                                  : 0;
                                              const totalTaxValue =
                                                data.taxableAmount !== ""
                                                  ? formatAmount(
                                                      parseFloat(
                                                        data.taxableAmount
                                                      )
                                                    )
                                                  : 0;
                                              return (
                                                <tr
                                                  key={index}
                                                  className={
                                                    "table-purchase-invoice-preview-row"
                                                  }
                                                >
                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-activities-purchase-invoice-tax-preview-data text-[12px] pr-3 pl-1"
                                                        : "table-activities-purchase-invoice-tax-preview-data text-[12px] p-1"
                                                    }
                                                  >
                                                    {data.hsnCode
                                                      ? data.hsnCode
                                                      : ""}
                                                  </td>
                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-activities-purchase-invoice-tax-preview-data text-[12px] pr-3 pl-1 text-end"
                                                        : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                    }
                                                  >
                                                    {taxableValue}
                                                  </td>
                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-activities-purchase-invoice-tax-preview-data text-[12px] pr-3 pl-1 text-end"
                                                        : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                    }
                                                  >
                                                    {taxPercentage
                                                      ? taxPercentage + " %"
                                                      : 0 + " %"}
                                                  </td>

                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-activities-purchase-invoice-tax-preview-data text-[12px] pr-3 pl-1 text-end"
                                                        : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                    }
                                                  >
                                                    {taxPercentageValue
                                                      ? taxPercentageValue
                                                      : 0}
                                                  </td>
                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-activities-purchase-invoice-tax-preview-data text-[12px] pr-3 pl-1 text-end"
                                                        : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                    }
                                                  >
                                                    {taxPercentage
                                                      ? taxPercentage + " %"
                                                      : 0 + " %"}
                                                  </td>
                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-activities-purchase-invoice-tax-preview-data text-[12px] pr-3 pl-1 text-end"
                                                        : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                    }
                                                  >
                                                    {taxPercentageValue
                                                      ? taxPercentageValue
                                                      : 0}
                                                  </td>
                                                  <td
                                                    className={
                                                      downloadLoading
                                                        ? "table-purchase-preview-print-data text-[12px] pr-3 pl-1 text-end"
                                                        : "table-purchase-preview-print-data text-[12px] text-end"
                                                    }
                                                  >
                                                    <div className="flex justify-end">
                                                      <p className="ml-1">
                                                        ₹{" "}
                                                        <span
                                                          style={{
                                                            fontFamily:
                                                              "Poppins",
                                                          }}
                                                        >
                                                          {" "}
                                                          {totalTaxValue
                                                            ? totalTaxValue
                                                            : 0}
                                                        </span>
                                                      </p>
                                                    </div>
                                                  </td>
                                                </tr>
                                              );
                                            }
                                          )
                                        : ""}
                                    </tbody>
                                  </table>
                                </Col>
                              ) : (
                                ""
                              )}
                              <Col
                                md={24}
                                sm={24}
                                xs={24}
                                xxl={24}
                                xl={24}
                                lg={24}
                                style={{
                                  border: "1.5px solid black",
                                }}
                                className="mt-2"
                              >
                                <Row className="">
                                  <Col
                                    md={24}
                                    sm={24}
                                    xs={24}
                                    xxl={24}
                                    xl={24}
                                    lg={24}
                                    style={{
                                      width: expensePrint ? "100%" : "",
                                      borderBottom: expensePrint
                                        ? "1.5px solid black"
                                        : "",
                                      padding: "6px",
                                    }}
                                  >
                                    <div className="purchase-label">
                                      <h1
                                        className={
                                          downloadLoading
                                            ? "font-black text-start text-[11px]"
                                            : "font-black text-start text-[13px]"
                                        }
                                      >
                                        Total Amount (in words)
                                      </h1>
                                      <h1
                                        className={
                                          downloadLoading
                                            ? "font-medium text-[11px] text-start"
                                            : "font-medium text-[13px] text-start"
                                        }
                                      >
                                        {expenseInvoiceData &&
                                        expenseInvoiceData.totalAmount
                                          ? toWords.convert(
                                              expenseInvoiceData.totalAmount,
                                              {
                                                currency: true,
                                                ignoreDecimal: true,
                                              }
                                            )
                                          : ""}
                                      </h1>
                                    </div>
                                  </Col>
                                </Row>
                              </Col>
                            </Row>
                          </Col>
                        </Row>
                      </div>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Col>

            {/* Parties input section with bulk actions */}
          </Row>
        </Col>
      </Row>

      <Modal
        open={pageRouting}
        onOk={() => {
          setPageRouting(false);
          history.push("/expenses");
        }}
        closeIcon
        maskClosable={false}
        rootClassName="p-15 h-[300px]"
        okText={"Yes, Leave"}
        cancelText={"No, Stay"}
        onCancel={() => setPageRouting(false)}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="text-center flex justify-center">
            <div className="mr-3">
              <OkBtn />
            </div>
            <CancelBtn />
          </div>
        )}
        width={500}
      >
        <div className="text-center w-[100%]">
          <ExclamationCircleOutlined className="mb-2 text-center text-[#f1c40f] font-bold text-[44px]" />
          <h1 className="text-center text-[18px] font-bold">
            Are you sure you want to leave this page?
          </h1>
          <p className="text-center text-[14px] mt-2">
            All unsaved changes will be lost!
          </p>
        </div>
      </Modal>

      {/* Delete Expense modal */}

      <Modal
        open={deleteExpenseModal}
        onOk={() => {
          deleteExpensesInvoice();
        }}
        closeIcon
        maskClosable={false}
        okText={`Delete Expense Invoice`}
        cancelText={"Cancel"}
        okType="danger"
        okButtonProps={{
          disabled: isButtonDisabled ? true : false,
        }}
        onCancel={() => setExpenseDeleteModal(false)}
        height={300}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="text-center flex justify-center">
            <CancelBtn />
            <div className="ml-3">
              <OkBtn />
            </div>
          </div>
        )}
      >
        <div className="text-center w-[100%] p-4">
          <ExclamationCircleOutlined className="mb-2 text-center text-[#f1c40f] font-bold text-[44px]" />
          <h1 className="text-center text-[18px] font-bold">
            Are you sure you want to delete these expense?
          </h1>
          <p className="text-center text-[14px] mt-2">
            The selected expense will be deleted from the expense Inventory.
            Once deleted you will not be able to restore these expense.
          </p>
        </div>
      </Modal>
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
        }}
        pauseOnHover
        theme="dark"
      />
    </React.Fragment>
  );
};

ExpensesPreview.propTypes = {
  location: PropTypes.any,
};

export default ExpensesPreview;
