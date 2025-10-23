/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import MetaTags from "react-meta-tags";
import {
  Col,
  Row,
  Modal,
  Tooltip,
  Badge,
  Skeleton,
  Popover,
  Button,
  Image,
  Spin,
} from "antd";
import {
  // EditOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  ExclamationCircleOutlined,
  DownloadOutlined,
  DownOutlined,
  ShareAltOutlined,
  PrinterFilled,
  EyeFilled,
} from "@ant-design/icons";
import "./index.css";
// import { Link } from "react-router-dom";
import { useHistory } from "react-router";
import moment from "moment";
import PropTypes from "prop-types";
import { isEmpty } from "lodash";
import { useDispatch, useSelector } from "react-redux";
import { toast, ToastContainer } from "react-toastify";
import {
  // deletePurchaseList,
  loadPurchaseOrders,
} from "../../store/purchase-orders/actions";
import { ledgerStatementList } from "../Items/data";
// import html2canvas from "html2canvas";
import { ToWords } from "to-words";
// import jsPDF from "jspdf";
import html2pdf from "html2pdf.js";
import ReactToPrint from "react-to-print";
import useMedia from "use-media-antd-query";
import api from "../../helpers";
import { formatAmount } from "../../components/utils";
import { FaRegEdit } from "react-icons/fa";

const PurchaseSelection = (props) => {
  const [loading, setLoading] = useState(false);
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
  // const userInfoName = !isEmpty(userNameDetails)
  //   ? userNameDetails.user.name
  //   : "";
  const userOrganisationName = !isEmpty(userNameDetails)
    ? userNameDetails.user.organizations[0].organizationName
    : "";
  const userInfoMobile = !isEmpty(userNameDetails)
    ? userNameDetails.user.mobileNo
    : "";
  const purchaseListId = { organizationId: userInfoDetails };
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
  const stateId =
    userOrganizationDetails &&
    userOrganizationDetails !== undefined &&
    userOrganizationDetails.stateId !== undefined
      ? userOrganizationDetails.stateId
      : "";
  //Props values from parties home

  const itemList =
    props.location && props.location.state ? props.location.state.itemLi : "";

  // const organizationId = props.location.state
  //   ? props.location.state.organizationId
  //   : "";
  const userId = props.location.state ? props.location.state.userId : "";

  const purchaseData =
    props.location && props.location.state ? props.location.state : "";

  //bill status
  // const billStatus =
  //   purchaseData &&
  //   purchaseData.billStatus &&
  //   purchaseData.billStatus.length > 0
  //     ? purchaseData.billStatus[0].billStatusNo
  //     : "";
  // const billStatusName =
  //   purchaseData &&
  //   purchaseData.billStatus &&
  //   purchaseData.billStatus.length > 0
  //     ? purchaseData.billStatus[0].statusName
  //     : "";
  const purchaseOrderStatus =
    purchaseData && purchaseData.status && purchaseData.status.length > 0
      ? purchaseData.status[0].statusCode
      : "";

  const purchaseInvoiceVendorAddress =
    purchaseData && purchaseData.vendorAddress.length > 0
      ? purchaseData.vendorAddress[0]
      : "";

  //api loader
  useEffect(() => {
    dispatch(loadPurchaseOrders(purchaseListId));
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //Reducer state
  const { organization_list = [] } = useSelector((state) => state.Organisation);
  const GSTIN =
    organization_list &&
    organization_list !== undefined &&
    organization_list.gstNumber !== undefined
      ? organization_list.gstNumber
      : "";
  const [pageRouting, setPageRouting] = useState(false);
  const history = useHistory();

  //category api integrations
  const [deletePurchaseModal, setDeletePurchaseModal] = useState(false);
  const [convertPurchase, setConvertPurchase] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  //deletPurchase api integrations
  const deletePurchaseOrders = () => {
    setIsButtonDisabled(true);
    setTimeout(() => {
      setIsButtonDisabled(false);
    }, 6000);
    const itemListData = {
      organizationId: userInfoDetails,
      poId: purchaseData._id,
      deletedBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
    };
    api
      .post("/org/deletepurchaseorder", itemListData)
      .then((res) => {
        setTimeout(() => {
          toast.error("Purchase orders deleted successfully");
          dispatch(loadPurchaseOrders(purchaseListId));
          setDeletePurchaseModal(false);
          setTimeout(() => {
            history.push("/purchase-orders");
          }, 1000);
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
    // dispatch(deletePurchaseList(itemListData));
  };

  //Ledger statement section

  // const [mouseEnter, setMouseEnter] = useState(false);

  // const startOfMonth = moment().startOf("month").format("YYYY-MM-DD");
  // const endOfMonth = moment().endOf("month").format("YYYY-MM-DD");

  // console.log(ledgerData, "ledgerData");
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
  }, []);

  const items = purchaseData?.items || [];

  const taxData =
    Array.isArray(items) && items.length > 0 && items[0]?.itemId
      ? items.reduce((acc, item) => {
          const taxValue = item.taxPercentageName ?? "0";

          const existing = acc[taxValue] || {
            taxPercentageName: taxValue,
            count: 0,
            totalSum: 0,
            qty: 0,
            priceofitem: 0,
            discount: 0,
            hsnCode: "",
          };
          console.log(item, "item from tax");
          const qty = item.qty || 0;
          const priceofitem = item.priceofitem || 0;
          // Always create a new object (never modify in-place)
          acc[taxValue] = {
            ...existing,
            count: existing.count + 1,
            totalSum: existing.totalSum + (item.tax || 0),
            qty: qty,
            priceofitem: existing.priceofitem + qty * priceofitem,
            discount: existing.discount,
            hsnCode: existing.hsnCode,
            taxPercentageName: existing.taxPercentageName,
          };

          return acc;
        }, {})
      : {};

  console.log(taxData, "taxData");

  // Common taxes (appear more than once) with their total sum
  const commonTaxes =
    taxData !== undefined
      ? Object.keys(taxData)
          .filter((tax) => taxData[tax].count > 1)
          .map((tax) => {
            return {
              // tax: Number(tax),
              tax: taxData[tax].totalSum,
              qty: taxData[tax].qty,
              taxPercentageName: taxData[tax].taxPercentageName,
              priceofitem: taxData[tax].priceofitem,
              discount: taxData[tax].discount,
              hsnCode: taxData[tax].hsnCode,
            };
          })
      : [];
  console.log(commonTaxes, "commonTaxes");
  // Unique taxes (appear only once)
  const uniqueTaxes =
    taxData !== undefined
      ? Object.keys(taxData)
          .filter((tax) => taxData[tax].count === 1)
          .map((tax) => {
            return {
              // tax: Number(tax),
              tax: taxData[tax].totalSum,
              qty: taxData[tax].qty,
              taxPercentageName: taxData[tax].taxPercentageName,
              priceofitem: taxData[tax].priceofitem,
              discount: taxData[tax].discount,
              hsnCode: taxData[tax].hsnCode,
            };
          })
      : [];

  const combinedTaxes =
    commonTaxes && commonTaxes.length > 0 && uniqueTaxes.length > 0
      ? commonTaxes.concat(uniqueTaxes)
      : commonTaxes && commonTaxes.length > 0 && uniqueTaxes.length == 0
      ? commonTaxes
      : commonTaxes && commonTaxes.length == 0 && uniqueTaxes.length > 0
      ? uniqueTaxes
      : [];

  const toWords = new ToWords();

  //state data's

  // const purchaseOrdersTable =
  //   purchase_order_list && purchase_order_list.length > 0
  //     ? purchase_order_list.map((data, index) => {
  //         return {
  //           _id: data._id,
  //           key: index + 1,
  //           NetAmount: data.totalAmount,
  //           authorizedsignatur: data.authorizedsignatur,
  //           autoamountroundoff: data.autoamountroundoff,
  //           beforeautoroundoffamount: data.beforeautoroundoffamount,
  //           charge: data.charge,
  //           createdAt: data.createdAt
  //             ? moment(data.createdAt).format("DD-MM-YYYY")
  //             : "",
  //           createdBy: data.createdBy,
  //           financialyearId: data.financialyearId,
  //           isHistory: data.isHistory,
  //           items: data.items,
  //           notes: data.notes,
  //           organizationId: data.organizationId,
  //           poDate: data.poDate ? moment(data.poDate).format("DD-MM-YYYY") : "",
  //           poNo: data.poNo,
  //           povalidDate: data.povalidDate
  //             ? moment(data.povalidDate).format("DD-MM-YYYY")
  //             : "",
  //           subtotalamount: data.subtotalamount,
  //           taxableAmonut: data.taxableAmonut,
  //           termsandconditions: data.termsandconditions,
  //           totaltax: data.totaltax,
  //           totaltaxableValue: data.totaltaxableValue,
  //           transActionType: data.transActionType,
  //           type: data.type,
  //           updatedAt: data.updatedAt,
  //           vendorAddress: data.vendorAddress,
  //           vendorCity: data.vendorCity,
  //           vendorId: data.vendorId,

  //           vendorName: data.vendorName,
  //           vendorNameValue: data.vendorName,

  //           status: (
  //             <Badge
  //               className={
  //                 data.status &&
  //                 data.status.length > 0 &&
  //                 data.status[0].statusName === "Active"
  //                   ? "bg-[#edf6ef] font-semibold rounded-md text-[#49a563] p-2"
  //                   : "bg-[#f1e7e9] font-semibold rounded-md text-[#d01717] p-2"
  //               }
  //             >
  //               {data.status &&
  //                 data.status.length > 0 &&
  //                 data.status[0].statusName}
  //             </Badge>
  //           ),
  //         };
  //       })
  //     : [];

  const [downloadLoading, setDownloadLoading] = useState(false);
  const [purchasePrint, setPurchasePrint] = useState(false);
  const purchaseOrderRef = useRef(null);
  //download pdf
  const handleDownloadPDF = () => {
    setDownloadLoading(true);
    setTimeout(() => {
      setDownloadLoading(false);
    }, 3000);
    const content = purchaseOrderRef.current;

    // setTimeout(() => {
    //   html2canvas(content, {
    //     scale: 1.4,
    //     useCORS: true,
    //     logging: false,
    //     willReadFrequently: false, // helps reduce memory load
    //   }).then((canvas) => {
    //     const imgData = canvas.toDataURL("image/png");
    //     const pdf = new jsPDF("p", "mm", "a4");
    //     const imgProps = pdf.getImageProperties(imgData);
    //     const pdfWidth = 210; // A4 width in mm
    //     // const pdfHeight = 297; // A4 height in mm
    //     const imgWidth = pdfWidth - 17; // add margin if needed
    //     const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
    //     pdf.addImage(imgData, "PNG", 8, 10, imgWidth, imgHeight);
    //     pdf.save(
    //       `${purchaseData && purchaseData.vendorName}_Purchase_Order_${
    //         purchaseData && purchaseData.prefixName !== undefined
    //           ? purchaseData.prefixName + purchaseData.poNo
    //           : purchaseData.poNo
    //       }.pdf`
    //     );
    //     // Specify the name of the downloaded PDF file
    //   });
    // }, 1200);
    // const element = invoiceRef.current;

    const opt = {
      margin: 5,
      filename: `${purchaseData && purchaseData.vendorName}_Purchase_Orders_${
        purchaseData && purchaseData.prefixName !== undefined
          ? purchaseData.prefixName + purchaseData.poNo
          : purchaseData.poNo
      }.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(opt).from(content).save();
  };

  // const pdfContent = document.getElementById("pdf-content");
  //print pdf
  // const handlePrintPDF = useReactToPrint({
  //   pageStyle: `@media print {
  //     @page {
  //       margin: 13px;
  //     }
  //   }`,
  //   content: purchaseOrderRef,
  // });
  const emptyRow =
    "table-activities-purchase-preview-data-new font-semibold text-[14px]";
  const totalRow =
    "table-activities-purchase-total-head p-2 text-end text-[12px]";
  const totalText =
    "text-end table-activities-purchase-head uppercase p-2 font-black text-[12px]";
  // const paidTotalRow =
  //   "text-end table-activities-paid-purchase-head uppercase p-2 font-semibold text-[12px]";
  // const paidTotalText =
  //   "table-activities-paid-total-purchase-head p-2 text-end text-[13px]";
  const gstRateRow =
    "capitalize table-activities-purchase-preview-head text-[12px] font-semibold";
  const gstRateFinalRow =
    "capitalize table-sales-invoice-print-total-head text-[12px] font-semibold";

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

  //Calculate totals
  const calculateTotals = (rows) => {
    let quantityCount = 0;
    let discountPrice = 0;
    let taxPrice = 0;

    rows.forEach((row) => {
      quantityCount += parseFloat(row.qty) || 0;
      discountPrice += parseFloat(row.discount) || 0;
      taxPrice += parseFloat(row.tax) || 0;
    });

    return { quantityCount, discountPrice, taxPrice };
  };

  const [totals, setTotals] = React.useState({
    quantityCount: 0,
    discountPrice: 0,
    taxPrice: 0,
  });

  useEffect(() => {
    if (purchaseData && purchaseData.items.length > 0) {
      const total = calculateTotals(purchaseData.items);
      setTotals(total);
    }
  }, [purchaseData]);
  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Purchase Orders Preview | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid rounded-sm">
        <Col md={24} lg={24} sm={24} xs={24} xl={24} xxl={24}>
          <Row>
            <Col md={24} lg={24} sm={24} xs={24} xl={24} xxl={24}>
              <Row>
                <Col
                  md={24}
                  lg={24}
                  sm={24}
                  xs={24}
                  xl={24}
                  xxl={24}
                  className="bg-[#ffffff]"
                >
                  <div className="font-poppins flex justify-between pl-[20px] pr-[20px] mt-4">
                    <div className="flex">
                      <ArrowLeftOutlined
                        onClick={() => setPageRouting(true)}
                        className="font-bold text-[18px]"
                      />
                      <h1 className="text-[18px] ml-2 mt-2 purchase-label font-semibold">
                        {"Purchase Orders #"}
                        {purchaseData && purchaseData.prefixName !== undefined
                          ? purchaseData.prefixName + purchaseData.poNo
                          : purchaseData.poNo}
                      </h1>
                      {purchaseOrderStatus !== undefined ? (
                        <Badge
                          className={
                            purchaseOrderStatus === 1
                              ? "bg-[#edf6ef] font-label text-[13px] capitalize font-semibold rounded-md text-[#49a563] h-[30px] mt-1 p-2 ml-4"
                              : "bg-[#f1e7e9] font-label text-[13px] capitalize font-semibold rounded-md text-[#d01717] h-[30px] mt-1 p-2 ml-4"
                          }
                        >
                          {purchaseOrderStatus === 1 ? "Open" : "Closed"}
                        </Badge>
                      ) : (
                        ""
                      )}
                    </div>

                    <div className="flex">
                      <Tooltip
                        title={
                          purchaseOrderStatus !== undefined &&
                          purchaseOrderStatus === 2
                            ? "View Purchase Order Details"
                            : "Edit Purchase Order Details"
                        }
                        placement="left"
                        rootClassName="text-[10px]"
                      >
                        {purchaseOrderStatus !== undefined &&
                        purchaseOrderStatus === 2 ? (
                          <div
                            onClick={() => {
                              history.push({
                                pathname: "/create-purchase-orders",
                                state: {
                                  purchaseData: purchaseData
                                    ? purchaseData
                                    : "",
                                  organizationId: userInfoDetails,
                                  userId: userId,
                                  mode: "update",
                                  itemList: itemList,
                                },
                              });
                            }}
                            className={
                              "border flex rounded-md justify-between  pl-3 pr-2 pt-2 pb-2 ml-3 cursor-pointer"
                            }
                          >
                            <EyeFilled className="cursor-pointer text-[18px] pr-3" />
                          </div>
                        ) : (
                          <div
                            onClick={() => {
                              history.push({
                                pathname: "/create-purchase-orders",
                                state: {
                                  purchaseData: purchaseData
                                    ? purchaseData
                                    : "",
                                  organizationId: userInfoDetails,
                                  userId: userId,
                                  mode: "update",
                                  itemList: itemList,
                                },
                              });
                            }}
                            className={
                              purchaseOrderStatus !== undefined &&
                              purchaseOrderStatus === 2
                                ? "border flex rounded-md justify-between  pl-3 pr-2 pt-2 pb-2 ml-3 pointer-events-none opacity-1"
                                : "border flex rounded-md justify-between  pl-3 pr-2 pt-2 pb-2 ml-3 cursor-pointer"
                            }
                          >
                            <FaRegEdit className="text-[18px] font-semibold" />
                          </div>
                        )}
                      </Tooltip>
                      <Tooltip
                        title="Delete This Purchase"
                        placement="bottom"
                        rootClassName="text-[10px]"
                      >
                        <div
                          onClick={() => setDeletePurchaseModal(true)}
                          className={
                            purchaseOrderStatus !== undefined &&
                            purchaseOrderStatus === 2
                              ? "border border-1 border-red-200 text-[red] rounded-md ml-3 p-2.5 pointer-events-none opacity-1"
                              : "border border-1 border-red-200 text-[red] rounded-md ml-3 p-2.5 cursor-pointer"
                          }
                        >
                          <DeleteOutlined />
                        </div>
                      </Tooltip>
                    </div>
                  </div>
                </Col>
                <Col
                  md={24}
                  lg={24}
                  sm={24}
                  xs={24}
                  xl={24}
                  xxl={24}
                  className="pl-4 pt-4 pb-4 pr-1 bg-[#ffffff]"
                >
                  <Row
                    className={
                      media === "md" || media === "xs" || media === "sm"
                        ? "flex flex-col"
                        : "flex"
                    }
                  >
                    <Col md={18} lg={18} sm={24} xs={24} xl={18} xxl={18}>
                      <Row>
                        <Col
                          md={6}
                          lg={5}
                          sm={18}
                          xs={18}
                          xl={4}
                          xxl={4}
                          className={
                            media === "md" || media === "xs" || media === "sm"
                              ? "mb-2 pr-3"
                              : "pr-3"
                          }
                        >
                          {loading ? (
                            <Skeleton.Input className="w-[100%]"></Skeleton.Input>
                          ) : (
                            <div
                              style={{
                                fontFamily: "Poppins",
                              }}
                              onClick={handleDownloadPDF}
                              className="cursor-pointer flex border flex pt-2 pb-2 pl-2 pr-4 rounded-md border-1 track-wider text-start lg:text-center xl:text-center"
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
                          md={6}
                          lg={5}
                          sm={18}
                          xs={18}
                          xl={5}
                          xxl={4}
                          className={
                            media === "md" || media === "xs" || media === "sm"
                              ? "mb-2 pr-3"
                              : "pr-3"
                          }
                        >
                          {loading ? (
                            <Skeleton.Input className="w-[100%]"></Skeleton.Input>
                          ) : (
                            <div
                              className="cursor-pointer w-[100%]"
                              onClick={() => {
                                setPurchasePrint(true);
                                setTimeout(() => {
                                  setPurchasePrint(false);
                                }, 4000);
                              }}
                            >
                              <ReactToPrint
                                documentTitle={`${
                                  purchaseData && purchaseData.vendorName
                                }_Purchase_Order_${
                                  purchaseData &&
                                  purchaseData.prefixName !== undefined
                                    ? purchaseData.prefixName +
                                      purchaseData.poNo
                                    : purchaseData.poNo
                                }.pdf`}
                                pageStyle="@page { size: A4; margin: 5mm }" // Optional custom print styles */}
                                trigger={() => (
                                  <div
                                    style={{
                                      fontFamily: "Poppins",
                                    }}
                                    className=" track-wider flex border pt-2 pb-2 pl-2 pr-4 rounded-md border-1 text-start"
                                  >
                                    {purchasePrint ? (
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
                                content={() => purchaseOrderRef.current}
                              />
                            </div>
                          )}
                        </Col>
                        <Col
                          md={6}
                          lg={5}
                          sm={18}
                          xs={18}
                          xl={4}
                          xxl={4}
                          className={
                            media === "md" || media === "xs" || media === "sm"
                              ? "mb-2 pr-3"
                              : ""
                          }
                        >
                          {loading ? (
                            <Skeleton.Input className="w-[100%]"></Skeleton.Input>
                          ) : (
                            <div className="text-start">
                              <Popover
                                placement="bottomRight"
                                trigger={"click"}
                                content={ledgerStatementList}
                              >
                                <Tooltip
                                  title="Easily perform bulk actions on all your Parties"
                                  placement="left"
                                  rootClassName="text-[10px]"
                                >
                                  <div
                                    style={{
                                      fontFamily: "Poppins",
                                    }}
                                    className="border rounded-sm flex justify-between pl-3 pr-2 pt-2 pb-2 cursor-pointer"
                                  >
                                    <div>
                                      <ShareAltOutlined className="mr-2" />
                                      Share
                                    </div>
                                    <DownOutlined />
                                  </div>
                                </Tooltip>
                              </Popover>
                            </div>
                          )}
                        </Col>
                      </Row>
                    </Col>
                    <Col md={6} lg={6} sm={24} xs={24} xl={6} xxl={6}>
                      <Row
                        className={
                          media === "xs" || media === "sm"
                            ? "flex"
                            : media === "md"
                            ? "flex mt-[-10px]"
                            : "flex justify-end"
                        }
                      >
                        <Col
                          md={22}
                          lg={22}
                          sm={24}
                          xs={24}
                          xl={20}
                          xxl={20}
                          style={{
                            fontFamily: "Poppins",
                            display: purchaseOrderStatus === 2 ? "none" : "",
                          }}
                          className={
                            media === "xl" || media === "xxl"
                              ? "ml-4"
                              : media === "md" || media === "lg"
                              ? "ml-1"
                              : ""
                          }
                        >
                          <div>
                            {loading ? (
                              <Skeleton.Input
                                style={{
                                  paddingRight: "25px",
                                  marginRight: "25px",
                                  width: "100%",
                                  height: "40px",
                                }}
                              ></Skeleton.Input>
                            ) : (
                              <Button
                                style={{
                                  fontFamily: "Poppins",
                                }}
                                className={
                                  media === "xs" || media === "sm"
                                    ? "w-[75%] bg-[blueviolet] hover:bg-[#987ab3] text-[white]"
                                    : media === "xl" || media === "xxl"
                                    ? "bg-[blueviolet] w-[90%] hover:bg-[#987ab3] text-[white]"
                                    : "bg-[blueviolet] w-[100%] hover:bg-[#987ab3] text-[white]"
                                }
                                // className={
                                //   "create-purchase-selection-orders-button"
                                // }
                                onClick={() => {
                                  setConvertPurchase(true);
                                  setTimeout(() => {
                                    setConvertPurchase(false);
                                  }, 2000);
                                  api
                                    .post(
                                      "/org/getpurchaseorderconvertpurchaseinvoices",
                                      {
                                        organizationId: userInfoDetails,
                                        poId: purchaseData._id,
                                      }
                                    )
                                    .then((res) => {
                                      console.log(
                                        res.data,
                                        "response purchase order"
                                      );
                                      history.push({
                                        pathname: "/create-purchase-invoice",
                                        state: {
                                          purchaseInvoice: res.data
                                            ? res.data
                                            : "",
                                          organizationId: userInfoDetails,
                                          userId: userId,
                                          itemList: itemList,
                                          mode: "create",
                                        },
                                      });
                                      return res.data;
                                    })
                                    .catch((error) => {
                                      Promise.reject(error);
                                    });
                                }}
                              >
                                {/* <Link
                                  to={{
                                    pathname: "/create-purchase-invoice",
                                    state: {
                                      purchaseInvoice: purchaseData
                                        ? purchaseData
                                        : "",
                                      organizationId: organizationId,
                                      userId: userId,
                                      itemList: itemList,
                                    },
                                  }}
                                > */}
                                {convertPurchase === true ? (
                                  <p className="flex">
                                    <Spin className="mr-1" /> Convert Purchase
                                    Invoice
                                  </p>
                                ) : (
                                  "Convert Purchase Invoice"
                                )}
                                {/* </Link> */}
                              </Button>
                            )}
                          </div>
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
                  <Row className="border border-b-1 border-t-0 border-x-0 flex mt-3 mb-3">
                    <Col
                      md={24}
                      lg={24}
                      sm={24}
                      xs={24}
                      xl={24}
                      xxl={24}
                      className="mb-4 pb-6"
                    >
                      <div
                        // onMouseEnter={() => setMouseEnter(true)}
                        // onMouseLeave={() => setMouseEnter(false)}
                        className={
                          // mouseEnter
                          //   ?
                          "border border-1 rounded-md pb-3 mb-3 bg-[#e5e5e5]"
                          // : "border border-1 rounded-md pt-3 pb-3 bg-[#e5e5e5]"
                        }
                      >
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
                            <Row
                              ref={purchaseOrderRef}
                              // style={
                              //   downloadLoading
                              //     ? {
                              //         width: "794px",
                              //         minHeight: "1123px",
                              //       }
                              //     : {}
                              // }
                            >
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
                                  Purchase Order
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
                                          width: purchasePrint ? "50%" : "50%",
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
                                              {purchaseData && userInfoMobile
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
                                          <p className="party-label flex">
                                            <p className="text-[12px] font-black mr-2">
                                              GSTIN:
                                              <span className="ml-1 font-medium capitalize">
                                                {GSTIN && GSTIN !== undefined
                                                  ? GSTIN
                                                  : ""}
                                              </span>
                                            </p>
                                          </p>
                                        </div>
                                      </Col>
                                      <Col
                                        style={{
                                          // borderBottom: purchasePrint
                                          //   ? "1.5px solid black"
                                          //   : "",
                                          width: purchasePrint ? "50%" : "50%",
                                        }}
                                      >
                                        <Row className="w-[100%] flex justify-between pl-5 pr-5 pt-4 pb-4">
                                          <div className="w-[50%]">
                                            <h1 className="purchase-label text-[13px] font-semibold mr-3">
                                              Purchase Order No:
                                            </h1>
                                            <p className="mt-[1px] text-[13px] purchase-label">
                                              {purchaseData &&
                                              purchaseData.prefixName !==
                                                undefined
                                                ? "#" +
                                                  purchaseData.prefixName +
                                                  purchaseData.poNo
                                                : "#" + purchaseData.poNo}
                                            </p>
                                          </div>
                                          <div className="w-[50%]">
                                            <h1 className="purchase-label text-[13px] font-semibold mr-3">
                                              Purchase Order Date:
                                            </h1>
                                            <p className="mt-[1px] text-[13px] purchase-label">
                                              {purchaseData
                                                ? moment(
                                                    purchaseData.poDate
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
                                        {purchaseData
                                          ? purchaseData.vendorName
                                          : ""}
                                      </p>
                                      <p className="mt-[1px] text-[12px] purchase-label">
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
                                      </p>
                                      <div className="flex">
                                        <p className="mt-[1px] mr-3 text-[12px] purchase-label">
                                          GSTIN:{" "}
                                          {/* {
                                                                     purchaseInvoiceVendorAddress.stateName
                                                                       ? purchaseInvoiceVendorAddress.stateName
                                                                       : ""} */}
                                        </p>
                                        <p className="mt-[1px] text-[12px] purchase-label">
                                          State:{" "}
                                          {purchaseInvoiceVendorAddress.stateName
                                            ? purchaseInvoiceVendorAddress.stateName
                                            : ""}
                                        </p>
                                      </div>
                                    </div>
                                  </Col>

                                  {/* PO statement */}
                                  <Col
                                    span={24}
                                    className="w-[100%]"
                                    style={{
                                      borderTop: purchasePrint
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
                                          <th className="w-[12%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Discount
                                          </th>
                                          <th className="w-[13%] uppercase table-activities-purchase-head text-[12px] font-semibold">
                                            Tax
                                          </th>
                                          <th className="w-[20%] uppercase text-end table-sales-invoice-print-main-head text-[12px] font-semibold">
                                            Amount
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody className="mb-8">
                                        {purchaseData &&
                                        purchaseData.items &&
                                        purchaseData.items.length > 0
                                          ? purchaseData.items.map(
                                              (data, index) => {
                                                const serialNoSelected =
                                                  data.serialDetails &&
                                                  data.serialDetails.length > 0
                                                    ? data.serialDetails
                                                        // .filter(
                                                        //   (data) =>
                                                        //     data.isChecked ===
                                                        //     true
                                                        // )
                                                        .map(
                                                          (data) =>
                                                            data.serialNo
                                                        )
                                                        .join(", ")
                                                    : "";
                                                return (
                                                  <tr
                                                    key={index}
                                                    className={
                                                      "w-[100%] table-purchase-invoice-preview-row-new"
                                                    }
                                                  >
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "table-activities-main-purchase-preview-data-new text-[12px] pr-3 pl-1"
                                                          : "table-activities-main-purchase-preview-data-new text-[13px]"
                                                      }
                                                    >
                                                      {index + 1}
                                                    </td>
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "table-activities-main-purchase-preview-data-new text-[12px] pr-3 pl-1"
                                                          : "table-activities-main-purchase-preview-data-new text-[13px]"
                                                      }
                                                    >
                                                      <p className="text-[black] text-start">
                                                        {data.itemName}
                                                      </p>
                                                      {data.serialDetails &&
                                                      data.serialDetails
                                                        .length > 0 ? (
                                                        <p className="font-label text-start text-[11px] flex flex-col font-medium">
                                                          Serial No:{" "}
                                                          <p className="text-[11px] font-medium">
                                                            {serialNoSelected}
                                                          </p>
                                                        </p>
                                                      ) : (
                                                        ""
                                                      )}
                                                      <p className="font-label text-start text-[#5a5a5a] text-[12px] font-medium">
                                                        {data.description
                                                          ? data.description
                                                          : ""}
                                                      </p>
                                                    </td>
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "text-[black] table-activities-main-purchase-preview-data-new text-[11px] pr-3 pl-1 text-end"
                                                          : "text-[black] table-activities-main-purchase-preview-data-new text-[12px] text-end"
                                                      }
                                                    >
                                                      {data.qty
                                                        ? data.qty + " PCS"
                                                        : 0 + " PCS"}
                                                    </td>

                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "text-[black] table-activities-main-purchase-preview-data-new text-[11px] pr-3 pl-1 text-end"
                                                          : "text-[black] table-activities-main-purchase-preview-data-new text-[12px] text-end"
                                                      }
                                                    >
                                                      {data &&
                                                      (data.priceofitem !=
                                                        null ||
                                                        data.priceofitem !=
                                                          undefined)
                                                        ? formatAmount(
                                                            parseFloat(
                                                              data.priceofitem
                                                            )
                                                          )
                                                        : // ? data.priceofitem.toLocaleString(
                                                          //     "en-IN"
                                                          //   )
                                                          ""}
                                                    </td>
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "table-activities-main-purchase-preview-data-new text-[11px] pr-3 pl-1 text-end"
                                                          : "table-activities-main-purchase-preview-data-new text-[12px] text-end"
                                                      }
                                                    >
                                                      <p className="text-[black] mt-1">
                                                        {data &&
                                                        (data.discount !=
                                                          null ||
                                                          data.discount !=
                                                            undefined)
                                                          ? formatAmount(
                                                              parseFloat(
                                                                data.discount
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
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "table-activities-main-purchase-preview-data-new text-[11px] pr-3 pl-1 text-end"
                                                          : "table-activities-main-purchase-preview-data-new text-[12px] text-end"
                                                      }
                                                    >
                                                      <p className="mt-1 text-[black] ">
                                                        {data &&
                                                        (data.tax != null ||
                                                          data.tax != undefined)
                                                          ? formatAmount(
                                                              parseFloat(
                                                                data.tax
                                                              )
                                                            )
                                                          : // ? data.tax.toLocaleString(
                                                            //     "en-IN"
                                                            //   )
                                                            "0"}
                                                      </p>

                                                      <p className="text-[11px] text-[#5a5a5a]">
                                                        (
                                                        {data.taxPercentageName !==
                                                          "" &&
                                                        data.taxPercentageName !==
                                                          null
                                                          ? data.taxPercentageName +
                                                            "%"
                                                          : "0%"}
                                                        )
                                                      </p>
                                                    </td>
                                                    <td
                                                      className={
                                                        downloadLoading
                                                          ? "text-[black] table-purchase-main-preview-items-print-data-new  text-[11px] pr-3 pl-1 text-end"
                                                          : "text-[black] table-purchase-main-preview-items-print-data-new  text-[12px] text-end"
                                                      }
                                                    >
                                                      {data &&
                                                      (data.amount != null ||
                                                        data.amount !=
                                                          undefined)
                                                        ? formatAmount(
                                                            parseFloat(
                                                              data.amount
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
                                            10 - purchaseData?.items?.length ||
                                            0,
                                        }).map((_, i) => (
                                          <tr
                                            key={`empty-${i}`}
                                            style={{
                                              height:
                                                purchaseData?.items?.length ===
                                                  1 && purchasePrint == true
                                                  ? "41px"
                                                  : purchaseData?.items
                                                      ?.length === 2 &&
                                                    purchasePrint == true
                                                  ? "35px"
                                                  : purchaseData?.items
                                                      ?.length === 3 &&
                                                    purchasePrint == true
                                                  ? "25px"
                                                  : purchaseData?.items
                                                      ?.length === 4 &&
                                                    purchasePrint == true
                                                  ? "23px"
                                                  : purchaseData?.items
                                                      ?.length === 5 &&
                                                    purchasePrint == true
                                                  ? "21px"
                                                  : purchaseData?.items
                                                      ?.length === 6 &&
                                                    purchasePrint == true
                                                  ? "19px"
                                                  : purchaseData?.items
                                                      ?.length === 7 &&
                                                    purchasePrint == true
                                                  ? "17px"
                                                  : purchaseData?.items
                                                      ?.length === 8 &&
                                                    purchasePrint == true
                                                  ? "15px"
                                                  : purchaseData?.items
                                                      ?.length === 9 &&
                                                    purchasePrint == true
                                                  ? "13px"
                                                  : purchaseData?.items
                                                      ?.length >= 10 &&
                                                    purchasePrint == true
                                                  ? "11px"
                                                  : purchaseData?.items
                                                      ?.length === 1
                                                  ? "45px"
                                                  : purchaseData?.items
                                                      ?.length === 2
                                                  ? "35px"
                                                  : purchaseData?.items
                                                      ?.length === 3
                                                  ? "27px"
                                                  : purchaseData?.items
                                                      ?.length === 4
                                                  ? "25px"
                                                  : purchaseData?.items
                                                      ?.length === 5
                                                  ? "23px"
                                                  : purchaseData?.items
                                                      ?.length === 6
                                                  ? "21px"
                                                  : purchaseData?.items
                                                      ?.length === 7
                                                  ? "19px"
                                                  : purchaseData?.items
                                                      ?.length === 8
                                                  ? "17px"
                                                  : purchaseData?.items
                                                      ?.length === 9
                                                  ? "15px"
                                                  : "13px",
                                            }}
                                          >
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                            <td className={emptyRow}>{""}</td>
                                          </tr>
                                        ))}

                                        {purchaseData &&
                                        purchaseData.discountAmount > 0 &&
                                        purchaseData.displayAfterTax ===
                                          true ? (
                                          <tr
                                            style={{
                                              // borderTop: "1.5px solid black",

                                              borderRight: "none",
                                            }}
                                            className="font-semibold"
                                          >
                                            <td className="table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {""}
                                            </td>
                                            <td
                                              style={{
                                                fontStyle: "italic",
                                              }}
                                              className={
                                                downloadLoading
                                                  ? "text-end table-activities-purchase-preview-data-new font-normal text-[11px]"
                                                  : "text-end table-activities-purchase-preview-data-new font-normal text-[12px]"
                                              }
                                            >
                                              Discount
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {"-"}
                                            </td>
                                            <td
                                              className={
                                                downloadLoading
                                                  ? "text-end table-purchase-invoice-print-preview-head font-normal text-[11px]"
                                                  : "text-end table-purchase-invoice-print-preview-head font-normal text-[13px]"
                                              }
                                            >
                                              <p className="">
                                                {purchaseData &&
                                                purchaseData.discountAmount > 0
                                                  ? "- ₹ " +
                                                    formatAmount(
                                                      parseFloat(
                                                        purchaseData.discountAmount
                                                      )
                                                    )
                                                  : "- ₹. 0.00"}
                                              </p>
                                            </td>
                                          </tr>
                                        ) : (
                                          ""
                                        )}

                                        {purchaseData &&
                                        purchaseData.autoroundoffamount !==
                                          "" ? (
                                          <tr
                                            style={{
                                              // borderTop: "1.5px solid black",

                                              borderRight: "none",
                                            }}
                                            className="font-semibold"
                                          >
                                            <td className="table-activities-purchase-preview-data-new font-normal text-[13px]">
                                              {""}
                                            </td>
                                            <td
                                              style={{
                                                fontStyle: "italic",
                                              }}
                                              className={
                                                downloadLoading
                                                  ? "text-end table-activities-purchase-preview-data-new font-normal text-[11px]"
                                                  : "text-end table-activities-purchase-preview-data-new font-normal text-[12px]"
                                              }
                                            >
                                              Round off Value
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td
                                              className={
                                                downloadLoading
                                                  ? "text-end table-purchase-invoice-print-preview-head font-normal text-[11px]"
                                                  : "text-end table-purchase-invoice-print-preview-head font-normal text-[13px]"
                                              }
                                            >
                                              <div className="flex justify-end">
                                                <p>
                                                  {purchaseData.isautoroundoffadd &&
                                                  purchaseData.isautoroundoffadd ==
                                                    true
                                                    ? "(+)"
                                                    : purchaseData.isautoroundoffreduce &&
                                                      purchaseData.isautoroundoffreduce ==
                                                        true
                                                    ? "(-)"
                                                    : ""}
                                                </p>

                                                <p className="ml-1">
                                                  {purchaseData &&
                                                  purchaseData.autoroundoffamount
                                                    ? "₹ " +
                                                      purchaseData.autoroundoffamount.toLocaleString(
                                                        "en-IN"
                                                      )
                                                    : "₹ " + 0}
                                                </p>
                                              </div>
                                            </td>
                                          </tr>
                                        ) : (
                                          ""
                                        )}
                                        {purchaseData &&
                                        purchaseData.charges &&
                                        purchaseData.charges.length > 0 ? (
                                          <tr
                                            style={{
                                              // borderTop: "1.5px solid black",

                                              borderRight: "none",
                                            }}
                                            className="font-semibold"
                                          >
                                            <td className="table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {""}
                                            </td>
                                            <td
                                              style={{
                                                fontStyle: "italic",
                                              }}
                                              className={
                                                downloadLoading
                                                  ? "text-end table-activities-purchase-preview-data-new font-normal text-[11px]"
                                                  : "text-end table-activities-purchase-preview-data-new font-normal text-[12px]"
                                              }
                                            >
                                              Additonal Charges
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td className="text-end table-activities-purchase-preview-data-new font-normal text-[11px]">
                                              {"-"}
                                            </td>
                                            <td
                                              className={
                                                downloadLoading
                                                  ? "text-end table-purchase-invoice-print-preview-head font-normal text-[11px]"
                                                  : "text-end table-purchase-invoice-print-preview-head font-normal text-[13px]"
                                              }
                                            >
                                              <p className="ml-1">
                                                {purchaseData &&
                                                purchaseData.charges &&
                                                purchaseData.charges.length > 0
                                                  ? "₹ " +
                                                    purchaseData.charges[0].chargeAmount.toLocaleString(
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
                                            borderBottom: "1.5px solid black",
                                            backgroundColor: "#e7e7e7",
                                          }}
                                          className="font-semibold mt-[100px]"
                                        >
                                          <td
                                            className="uppercase table-activities-purchase-head p-2 font-semibold text-[14px]"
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
                                                {totals.quantityCount}
                                              </p>
                                            </div>
                                          </td>
                                          <td className={totalText}></td>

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
                                                {totals && totals.discountPrice
                                                  ? parseFloat(
                                                      totals.discountPrice
                                                    ).toFixed(2)
                                                  : "0.00"}
                                              </p>
                                            </div>
                                          </td>
                                          <td className={totalRow}>
                                            <div className="flex justify-end">
                                              <p>₹</p>
                                              <p
                                                style={{
                                                  fontFamily: "Poppins",
                                                }}
                                                className="ml-1 font-black mt-[1px]"
                                              >
                                                {totals && totals.taxPrice
                                                  ? formatAmount(
                                                      parseFloat(
                                                        totals.taxPrice
                                                      )
                                                    )
                                                  : 0}
                                              </p>
                                            </div>
                                          </td>
                                          <td
                                            className={
                                              downloadLoading
                                                ? "table-sales-invoice-print-total-head p-1 text-end text-[11px]"
                                                : "table-sales-invoice-print-total-head p-2 text-end text-[12px]"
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
                                                {purchaseData &&
                                                purchaseData.totalAmount &&
                                                purchaseData.autoroundoff ===
                                                  true
                                                  ? Math.round(
                                                      parseFloat(
                                                        purchaseData.totalAmount
                                                      )
                                                    )
                                                  : purchaseData &&
                                                    purchaseData.totalAmount &&
                                                    purchaseData.autoroundoff ===
                                                      false
                                                  ? formatAmount(
                                                      parseFloat(
                                                        purchaseData.totalAmount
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
                                          <td className="table-activities-paid-purchase-head p-2 text-end"></td>
                                          <td className={paidTotalText}>
                                            <div className="flex justify-end">
                                              <p>₹</p>
                                              <p
                                                style={{
                                                  fontFamily: "Poppins",
                                                }}
                                                className="mt-[1px] ml-1 font-black"
                                              >
                                                {purchaseData &&
                                                purchaseData.amountreceived !==
                                                  0 &&
                                                purchaseData.autoroundoff ===
                                                  true
                                                  ? Math.round(
                                                      parseFloat(
                                                        purchaseData.amountreceived
                                                      )
                                                    )
                                                  : purchaseData &&
                                                    purchaseData.amountreceived !==
                                                      0 &&
                                                    purchaseData.autoroundoff ===
                                                      false
                                                  ? formatAmount(
                                                      parseFloat(
                                                        purchaseData.amountreceived
                                                      )
                                                    )
                                                  : "0.00"}
                                              </p>
                                            </div>
                                          </td>
                                        </tr> */}
                                      </tbody>
                                    </table>
                                  </Col>
                                </Row>
                              </Col>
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
                                className="mt-3"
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
                                      {stateId !==
                                      purchaseInvoiceVendorAddress.state ? (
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
                                      {stateId !==
                                      purchaseInvoiceVendorAddress.state ? (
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
                                      {stateId !==
                                      purchaseInvoiceVendorAddress.state ? (
                                        ""
                                      ) : (
                                        <th className={gstRateRow}>Rate</th>
                                      )}
                                      {stateId !==
                                      purchaseInvoiceVendorAddress.state ? (
                                        ""
                                      ) : (
                                        <th className={gstRateRow}>Amount</th>
                                      )}
                                      <th className={gstRateFinalRow}>{""}</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {purchaseData &&
                                    purchaseData.items &&
                                    purchaseData.items.length > 0 &&
                                    stateId !==
                                      purchaseInvoiceVendorAddress.state &&
                                    combinedTaxes &&
                                    combinedTaxes.length > 0
                                      ? combinedTaxes.map((data, index) => {
                                          const taxableValue =
                                            data.discount !== "" &&
                                            data.discount > 0
                                              ? formatAmount(
                                                  parseFloat(
                                                    data.priceofitem -
                                                      data.discount
                                                  )
                                                )
                                              : formatAmount(
                                                  parseFloat(data.priceofitem)
                                                );

                                          const taxPercentage =
                                            data.taxPercentageName !== ""
                                              ? parseFloat(
                                                  data.taxPercentageName
                                                )
                                              : 0;
                                          const taxPercentageValue =
                                            data.tax !== ""
                                              ? formatAmount(
                                                  parseFloat(data.tax)
                                                )
                                              : 0;
                                          const totalTaxValue =
                                            data.tax !== ""
                                              ? formatAmount(
                                                  parseFloat(data.tax)
                                                )
                                              : 0;
                                          return (
                                            <tr
                                              key={index}
                                              className={
                                                "table-purchase-invoice-preview-row-new"
                                              }
                                            >
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px]"
                                                }
                                              >
                                                {data.hsnCode
                                                  ? data.hsnCode
                                                  : ""}
                                              </td>
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                }
                                              >
                                                {taxableValue}
                                              </td>

                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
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
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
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
                                                        fontFamily: "Poppins",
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
                                        })
                                      : purchaseData &&
                                        purchaseData.items &&
                                        purchaseData.items.length > 0 &&
                                        stateId ===
                                          purchaseInvoiceVendorAddress.state &&
                                        combinedTaxes &&
                                        combinedTaxes.length > 0
                                      ? combinedTaxes.map((data, index) => {
                                          const taxableValue =
                                            data.discount !== "" &&
                                            data.discount > 0
                                              ? formatAmount(
                                                  parseFloat(
                                                    data.priceofitem -
                                                      data.discount
                                                  )
                                                )
                                              : formatAmount(
                                                  parseFloat(data.priceofitem)
                                                );
                                          const taxPercentage =
                                            data.taxPercentageName !== ""
                                              ? parseFloat(
                                                  data.taxPercentageName / 2
                                                )
                                              : 0;
                                          const taxPercentageValue =
                                            data.tax !== ""
                                              ? formatAmount(
                                                  parseFloat(data.tax / 2)
                                                )
                                              : 0;
                                          const totalTaxValue =
                                            data.tax !== ""
                                              ? formatAmount(
                                                  parseFloat(data.tax)
                                                )
                                              : 0;
                                          return (
                                            <tr
                                              key={index}
                                              className={
                                                "table-purchase-invoice-preview-row-new"
                                              }
                                            >
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px]"
                                                }
                                              >
                                                {data.hsnCode
                                                  ? data.hsnCode
                                                  : ""}
                                              </td>
                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
                                                    : "table-activities-purchase-invoice-tax-preview-data text-[12px] text-end"
                                                }
                                              >
                                                {taxableValue}
                                              </td>

                                              <td
                                                className={
                                                  downloadLoading
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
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
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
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
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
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
                                                    ? "table-activities-purchase-invoice-tax-preview-data text-[12px]  pr-3 pl-1 text-end"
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
                                                        fontFamily: "Poppins",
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
                                        })
                                      : ""}
                                  </tbody>
                                </table>
                              </Col>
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
                                className="mt-3"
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
                                      width: purchasePrint ? "100%" : "",
                                      borderBottom: purchasePrint
                                        ? "1.5px solid black"
                                        : "1.5px solid black",
                                      padding: "10px",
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
                                        {purchaseData &&
                                        purchaseData.totalAmount
                                          ? toWords.convert(
                                              purchaseData.totalAmount,
                                              {
                                                currency: true,
                                                ignoreDecimal: true,
                                              }
                                            )
                                          : ""}
                                      </h1>
                                    </div>
                                  </Col>
                                  <Col
                                    md={24}
                                    sm={24}
                                    xs={24}
                                    xxl={24}
                                    xl={24}
                                    lg={24}
                                  >
                                    <Row
                                      className={
                                        downloadLoading || purchasePrint
                                          ? "flex"
                                          : "flex"
                                      }
                                    >
                                      <Col
                                        style={{
                                          borderRight: purchasePrint
                                            ? "1.5px solid black"
                                            : "1.5px solid black",
                                          width: "50%",
                                        }}
                                        className="p-2"
                                      >
                                        <div className="w-[100%] purchase-label">
                                          <h1
                                            className={"font-black text-[13px]"}
                                          >
                                            Notes
                                          </h1>
                                          <p className={"text-[13px]"}>
                                            {purchaseData
                                              ? purchaseData.notes
                                              : ""}
                                          </p>
                                        </div>
                                        <div className="w-[100%] purchase-label mt-1">
                                          <h1
                                            className={"font-black text-[13px]"}
                                          >
                                            Terms and Conditions
                                          </h1>
                                          <p className={"text-[13px]"}>
                                            {purchaseData
                                              ? purchaseData.termsandconditions
                                              : ""}
                                          </p>
                                        </div>
                                      </Col>
                                      <Col
                                        className="p-2 flex justify-end"
                                        style={{
                                          width: "50%",
                                        }}
                                      >
                                        {" "}
                                        <div className="purchase-label mt-1">
                                          {purchaseData &&
                                          purchaseData.authorizedsignatur !==
                                            undefined ? (
                                            <Image
                                              height={20}
                                              width={130}
                                              src={
                                                purchaseData &&
                                                purchaseData.authorizedsignatur
                                              }
                                            />
                                          ) : (
                                            ""
                                          )}
                                          <h1 className={"mt-2 text-[14px]"}>
                                            {"Authorized Signatory For"}
                                          </h1>
                                          <p
                                            className={
                                              "text-[14px] uppercase font-semibold"
                                            }
                                          >
                                            {userOrganisationName
                                              ? userOrganisationName
                                              : ""}
                                          </p>
                                        </div>
                                      </Col>
                                    </Row>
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
          history.push("/purchase-orders");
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
          <h1 className="font-label text-center text-[16px] font-bold">
            Are you sure you want to leave this page?
          </h1>
          <p className="font-label text-center text-[13px] mt-2">
            All unsaved changes will be lost!
          </p>
        </div>
      </Modal>

      {/* Delete purchase modal */}

      <Modal
        open={deletePurchaseModal}
        onOk={() => {
          deletePurchaseOrders();
        }}
        closeIcon
        maskClosable={false}
        okText={`Delete Purchase Order`}
        cancelText={"Cancel"}
        okType="danger"
        okButtonProps={{
          disabled: isButtonDisabled ? true : false,
        }}
        onCancel={() => setDeletePurchaseModal(false)}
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
        <div className="text-center w-[100%] p-7">
          <ExclamationCircleOutlined className="mb-2 text-center text-[#f1c40f] font-bold text-[44px]" />
          <h1
            style={{
              fontFamily: "Poppins",
              fontSize: "14px",
            }}
            className="text-center text-[20px] font-bold"
          >
            Are you sure you want to delete these purchase?
          </h1>
          <p
            style={{
              fontFamily: "Poppins",
              fontSize: "12px",
            }}
            className="text-center text-[14px] mt-2"
          >
            The selected purchase will be deleted from the purchase Inventory.
            Once deleted you will not be able to restore these purchase.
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

PurchaseSelection.propTypes = {
  location: PropTypes.any,
};

export default PurchaseSelection;
