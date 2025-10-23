/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import MetaTags from "react-meta-tags";
import {
  Button,
  Checkbox,
  Col,
  Divider,
  Input,
  Modal,
  Row,
  // Space,
  Tooltip,
  Typography,
  Switch,
  AutoComplete,
  Select,
  Radio,
  Upload,
  Image,
  Skeleton,
} from "antd";
import qrCodeLogo from "../../assets/images/barcode-placeholder.svg";
import { toast, ToastContainer } from "react-toastify";
import DatePicker from "react-datepicker";
import {
  SettingOutlined,
  PlusOutlined,
  CloseCircleOutlined,
  PlusCircleFilled,
  DownOutlined,
  ArrowLeftOutlined,
  ArrowDownOutlined,
  SearchOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  SaveFilled,
  SaveOutlined,
} from "@ant-design/icons";
import PropTypes from "prop-types";
import { PiBarcodeBold } from "react-icons/pi";
import { isEmpty, isUndefined } from "lodash";
import { useHistory } from "react-router-dom";
// import { Prompt, useHistory } from "react-router-dom";
import moment from "moment";
import { BiCalendar, BiQrScan } from "react-icons/bi";
import axios from "axios";
import CreateItems from "../Items/items";
import useBeforeUnload from "../../components/Prompting";
import "./index.css";
import { useDispatch, useSelector } from "react-redux";
import SimpleReactValidator from "simple-react-validator";
import {
  loadPartyVendorAddress,
  loadPurchaseOrders,
  loadPurchaseRecordsMetaData,
} from "../../store/purchase-orders/actions";
import {
  createVendorList,
  loadVendor,
  updateVendorList,
} from "../../store/vendor/actions";
import {
  createCategoryList,
  loadCategory,
  loadItems,
} from "../../store/items/actions";
import "react-datepicker/dist/react-datepicker.css";
import api from "../../helpers";
import useMedia from "use-media-antd-query";
import {
  loadFinancialYearList,
  loadPrefixSettingsList,
} from "../../store/expenses/actions";
// import { loadPartyAccountList } from "../../store/payment-in/actions";

const CreatePurchaseOrders = (props) => {
  const history = useHistory();
  const dispatch = useDispatch();
  const media = useMedia();
  //validations
  const simpleValidator = useRef(new SimpleReactValidator());
  const [, forceUpdate] = useState();
  //initial loading states
  const [additionalOptions, setAdditionalOptions] = useState([]);
  const [discount, setDiscount] = useState([]);
  const [partyMode, setPartyMode] = useState("");
  const [autoRoundOffMethod, setAutoRoundOffMethod] = useState([]);
  const [poDate, setPoDate] = useState("");
  const [poNo, setPoNo] = useState("");
  const [validDate, setValidDate] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [orgInvoiceNo, setOrgInvoiceNo] = useState("");
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  // const [accountDetails, setAccountDetails] = useState([]);
  const [prefixValue, setPrefixValue] = useState("");
  const [isVendorButtonDisabled, setIsVendorButtonDisabled] = useState(false);
  //organisation id from login response
  const userName = localStorage.getItem("authData");

  const userNameDetails = JSON.parse(userName);

  const organizationId = !isEmpty(userNameDetails)
    ? userNameDetails.user.organizations[0].organizationId
    : "";
  const organizationName = !isEmpty(userNameDetails)
    ? userNameDetails.user.organizations[0].organizationName
    : "";
  const poNoValue =
    props && !isEmpty(props.state) && props.state ? props.state : "1";
  const userId = !isEmpty(userNameDetails) ? userNameDetails.user._id : "";

  const purchaseList = { organizationId: organizationId };

  const updatedData =
    props.location && props.location.state
      ? props.location.state.purchaseData
      : "";
  const purchaseOrderView =
    updatedData !== undefined &&
    updatedData.status &&
    updatedData.status.length > 0
      ? updatedData.status[0].statusName
      : "";
  const invoiceMode =
    props.location && props.location.state ? props.location.state.mode : "";

  //Initial load
  const purchasePrefixList = {
    organizationId: organizationId,
    isType: "isPurchaseOrder",
  };
  const poDateValue = moment().format("YYYY-MM-DD");
  const validDateValue = moment().add(30, "days").format("YYYY-MM-DD");
  const paymentTermsOnly = moment(validDateValue).diff(poDateValue, "days");
  const validDateUpdated =
    updatedData !== undefined && invoiceMode === "update"
      ? moment(updatedData.povalidDate).format("YYYY-MM-DD")
      : "";
  useEffect(() => {
    setAdditionalOptions({
      value: "No Tax Applicable",
      label: "No Tax Applicable",
    });
    setDiscount({
      value: "Display After Tax",
      label: "Display After Tax",
    });
    setAutoRoundOffMethod({
      value: "add",
      label: "+ Add",
    });
    if (poNoValue) {
      setPoNo(poNoValue);
    }
    // setAmountPaidList({
    //   label: "Cash",
    //   value: "66c9bd5ab3fca462ca48a87e",
    // });
    setPoDate(poDateValue);
    setTimeout(() => {
      if (invoiceMode === "update") {
        setValidDate(validDateUpdated);
      } else {
        setValidDate(validDateValue);
      }
    }, 500);
    setPaymentTerms(paymentTermsOnly);
    dispatch(loadFinancialYearList());
    dispatch(loadPrefixSettingsList(purchasePrefixList));
    dispatch(loadPurchaseRecordsMetaData(purchasePrefixList));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePoDateChange = (date) => {
    const poDateValues = moment(date).format("YYYY-MM-DD");
    const validDateValues = moment(validDate).format("YYYY-MM-DD");

    setPoDate(date);
    const paymentTermsOnly = moment(validDateValues).diff(poDateValues, "days");
    setPaymentTerms(paymentTermsOnly + 1);
  };
  const handleValidDateChange = (date) => {
    const poDateValues = moment(poDate).format("YYYY-MM-DD");
    const validDateValues = moment(date).format("YYYY-MM-DD");

    setValidDate(date);
    const paymentTermsOnly = moment(validDateValues).diff(poDateValues, "days");
    setPaymentTerms(paymentTermsOnly + 1);
  };

  //reducer state
  const { vendor_list = [] } = useSelector((state) => state.Vendor);
  const { recordsMetaData = {}, party_address_list = [] } = useSelector(
    (state) => state.PurchaseOrders
  );
  const { financial_year_list = [], prefix_settings_list } = useSelector(
    (state) => state.Expenses
  );
  const { organization_list = [] } = useSelector((state) => state.Organisation);
  //Reducer state
  const {
    items_list = [],
    category_list = [],
    // recordsMetaData = {},
  } = useSelector((state) => state.Items);
  const financialyearId =
    financial_year_list && financial_year_list.length > 0
      ? financial_year_list[0]._id
      : "";
  const stateId =
    organization_list &&
    organization_list !== undefined &&
    organization_list.stateId !== undefined
      ? organization_list.stateId
      : "";
  const categoryOptions =
    category_list.length > 0
      ? category_list.map((c) => {
          return {
            label: c.categoryName,
            shortCode: c.shortCode,
            value: c._id,
          };
        })
      : [];
  //create party modal states
  const [addressValidations, setAddressValidations] = useState(false);
  const [partyAddressData, setPartyAddressData] = useState([
    {
      address1: "",
      city: "",
      country: "",
      pincode: "",
      state: "",
      stateName: "",
      _id: "",
    },
  ]);

  const [partyModalData, setPartyModalData] = useState({
    mobile: "",
    vendorName: "",
    cityName: "",
    gstIn: "",
    billingAddress: "",
    totalAddress: "",
    state: "",
    billingCityName: "",
    billingAddressValue: "",
    totalBillingAddress: "",
    billingState: "",
    vendorId: "",
    _id: "",
  });

  const handleModalChange = (e) => {
    // setPartyModalData({
    //   ...partyModalData,
    //   [e.target.name]: e.target.value,
    // });
    const { name, value } = e.target;

    const validationRules = {
      // mobileNumber: /^[0-9]*$/, // Only numeric characters allowed
      mobile: /^[0-9]\d*\.?\d*$/,
    };
    if (validationRules[name]) {
      if (validationRules[name].test(value) || value === "") {
        setPartyModalData({
          ...partyModalData,
          [name]: value,
        });
      }
    } else {
      setPartyModalData({
        ...partyModalData,
        [name]: value,
      });
    }
  };

  const [newShippingData, setNewShippingData] = useState({
    cityName: "",
    billingAddress: "",
    totalAddress: "",
    state: "",
    _id: "",
  });

  const handleShippingModalChange = (e) => {
    setNewShippingData({
      ...newShippingData,
      [e.target.name]: e.target.value,
    });
  };

  useEffect(() => {
    if (party_address_list && party_address_list.length > 0) {
      setPartyAddressData(party_address_list);
    }
  }, [party_address_list]);

  //party vendor state modal section
  const [partyCheckedId, setPartyCheckedId] = useState("");
  const [sameAs, setSameAs] = useState("");
  const [stateData, setStateData] = useState([]);
  const [pincode, setPincode] = useState("");
  const [shippingState, setShippingState] = useState([]);
  const [shippingPincode, setShippingPincode] = useState("");
  const [billingStateData, setBillingStateData] = useState([]);
  const [billingPincode, setBillingPincode] = useState("");
  const [partyModal, setPartyModal] = useState(false);
  const [createPartyModal, setCreatePartyModal] = useState(false);
  const [createShippingModal, setCreateShippingModal] = useState(false);
  const [createNewShippingModal, setCreateNewShippingModal] = useState(false);
  const [addAddressShow, setAddAddressShow] = useState(false);
  const [addGstShow, setAddGstShow] = useState(false);
  const [billingAddressButtonDisabled, setBillingAddressButtonDisabled] =
    useState(false);

  //Billing modal
  const billingAddressSubmit = () => {
    if (
      isEmpty(newShippingData.billingAddress) &&
      shippingState &&
      shippingPincode
    ) {
      toast.error(
        `${
          isEmpty(newShippingData.billingAddress) &&
          (isEmpty(shippingState) || isEmpty(shippingPincode))
            ? "The street address field,"
            : ""
        } ${
          isEmpty(shippingState) && isEmpty(shippingPincode)
            ? "State field,"
            : isEmpty(shippingState) && !isEmpty(shippingPincode)
            ? "state field"
            : ""
        } ${isEmpty(shippingPincode) ? "pincode field" : ""} is required`
      );
    } else {
      setBillingAddressButtonDisabled(true);
      setTimeout(() => {
        setBillingAddressButtonDisabled(false);
      }, 4000);
      const partyAddress = {
        organizationId: organizationId,
        partyOrVendorId: partyModalData._id,
        shippingAddress: {
          address1: newShippingData.billingAddress,
          country: "India",
          state: !isEmpty(newShippingData.state)
            ? newShippingData.state
            : shippingState,
          pincode: shippingPincode,
          city: newShippingData.cityName,
        },
      };

      api
        .post("/org/addpartyorvendorshippingaddress", partyAddress)
        .then((res) => {
          setTimeout(() => {
            dispatch(
              loadPartyVendorAddress({
                organizationId: organizationId,
                partyorvendorId: partyModalData._id,
              })
            );
            setCreateNewShippingModal(false);
            toast.success("Shipping address added successfully");
          }, 1000);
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
              error.response.data.message);
          toast.error(errorMsg || "There is an issue while update the address");
          Promise.reject(error);
        });
    }
  };

  const billingAddressUpdate = () => {
    if (
      isEmpty(newShippingData.billingAddress) &&
      shippingState &&
      shippingPincode
    ) {
      toast.error(
        `${
          isEmpty(newShippingData.billingAddress) &&
          (isEmpty(shippingState) || isEmpty(shippingPincode))
            ? "The street address field,"
            : ""
        } ${
          isEmpty(shippingState) && isEmpty(shippingPincode)
            ? "State field,"
            : isEmpty(shippingState) && !isEmpty(shippingPincode)
            ? "state field"
            : ""
        } ${isEmpty(shippingPincode) ? "pincode field" : ""} is required`
      );
    } else {
      setBillingAddressButtonDisabled(true);
      setTimeout(() => {
        setBillingAddressButtonDisabled(false);
      }, 4000);
      const partyAddress = {
        organizationId: organizationId,
        partyOrVendorId: partyModalData._id,
        shippingAddressId: newShippingData._id,
        shippingAddress: {
          address1: newShippingData.billingAddress,
          country: "India",
          state: !isEmpty(newShippingData.state)
            ? newShippingData.state
            : shippingState,
          pincode: shippingPincode,
          city: newShippingData.cityName,
        },
      };
      api
        .put("/org/updatepartyorvendorshippingaddress", partyAddress)
        .then((res) => {
          setTimeout(() => {
            dispatch(
              loadPartyVendorAddress({
                organizationId: organizationId,
                partyorvendorId: partyModalData._id,
              })
            );
            toast.success("Shipping address updated successfully");
            setCreateNewShippingModal(false);
          }, 1500);
          return res.data;
        })
        .catch((error) => {
          const errorMsg =
            error &&
            error.response &&
            error.response.data &&
            error.response.data.error;
          toast.error(errorMsg || "There is an issue while update the address");
          Promise.reject(error);
        });
      // dispatch(createPartyVendorAddress(partyAddress));
    }
  };

  //parties rows
  const [vendorRows, setVendorRows] = useState([
    {
      vendorName: "",
      vendorNameValue: "",
      partyCode: "",
      billingAddress: [],
      shippingAddress: [],
      openingbalanceType: "",
      _id: "",
      state: "",
      currentBalance: "",
      status: "",
    },
  ]);

  const vendorDataTable =
    vendor_list && vendor_list.length > 0
      ? vendor_list.map((data, index) => {
          return {
            index: index + 1,
            billingAddress: data.billingAddress,
            shippingAddress: data.shippingAddress,
            _id: data._id,
            creditBalance: data.creditBalance,
            currentBalance: data.currentBalance,
            openingbalanceType: data.openingbalanceType,
            vendorName: data.vendorName ? data.vendorName : "--",
            creditLimit: data.creditLimit ? data.creditLimit : "--",
            displayName: data.displayName ? data.displayName : "--",
            status: data.status,
            updatedAt: data.updatedAt,
          };
        })
      : [];

  useEffect(() => {
    if (vendorDataTable && vendorDataTable.length > 0) {
      setVendorRows(vendorDataTable);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vendor_list]);

  //data table
  const [search, setSearch] = useState("");
  const [tableLoading, setTableLoading] = useState(false);

  const handleSearch = (event) => {
    const filteredRows = vendorDataTable
      .filter((row) =>
        row.vendorName.toLowerCase().includes(event.target.value.toLowerCase())
      )
      .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates

    setSearch(event.target.value);
    setVendorRows(filteredRows);
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 2000);
  };

  const purchasePartyData = {
    organizationId: organizationId,
    vendorName: partyModalData.vendorName,
    mobileNo: partyModalData.mobile ? partyModalData.mobile : "",

    placeofSupply: partyModalData.cityName ? partyModalData.cityName : "",

    billingAddress: [
      {
        address1: partyModalData.billingAddress,
        // address2: "Suite 456",
        country: "India",
        state: stateData,
        pincode: pincode,
        city: partyModalData.cityName,
      },
    ],
    shippingAddress:
      sameAs === true
        ? [
            {
              address1: partyModalData.billingAddressValue,
              // address2: "Suite 456",
              country: "India",
              state: billingStateData,
              pincode: billingPincode,
              city: partyModalData.billingCityName,
            },
          ]
        : [
            {
              address1: partyModalData.billingAddress,
              // address2: "Suite 456",
              country: "India",
              state: stateData,
              pincode: pincode,
              city: partyModalData.cityName,
            },
          ],
    createdBy: userId,
  };

  const purchasePartyObj = Object.keys(purchasePartyData).forEach(
    (k) => !purchasePartyData[k] && delete purchasePartyData[k]
  );
  const purchaseUpdatePartyData = {
    vendorId: partyModalData._id,
    organizationId: organizationId,
    vendorName: partyModalData.vendorName,
    mobileNo: partyModalData.mobile ? partyModalData.mobile : "",

    placeofSupply: partyModalData.cityName ? partyModalData.cityName : "",

    billingAddress: [
      {
        address1: partyModalData.billingAddressValue,
        // address2: "Suite 456",
        country: "India",
        state: billingStateData,
        pincode: billingPincode,
        city: partyModalData.billingCityName,
      },
    ],
    shippingAddress:
      sameAs === true
        ? [
            {
              address1: partyModalData.billingAddress,
              // address2: "Suite 456",
              country: "India",
              state: !isEmpty(partyModalData.state)
                ? partyModalData.state
                : stateData,
              pincode: pincode,
              city: partyModalData.cityName,
            },
          ]
        : [
            {
              address1: partyModalData.billingAddressValue,
              // address2: "Suite 456",
              country: "India",
              state: billingStateData,
              pincode: billingPincode,
              city: partyModalData.billingCityName,
            },
          ],
    createdBy: userId,
  };

  const purchaseUpdatePartyObj = Object.keys(purchaseUpdatePartyData).forEach(
    (k) => !purchaseUpdatePartyData[k] && delete purchaseUpdatePartyData[k]
  );

  //create items list
  const createVendorApi = () => {
    if (
      !isEmpty(partyModalData.vendorName) &&
      !isEmpty(partyModalData.billingAddress) &&
      !isEmpty(stateData) &&
      !isEmpty(pincode)
    ) {
      setIsVendorButtonDisabled(true);
      setTimeout(() => {
        setIsVendorButtonDisabled(false);
      }, 6000);
      dispatch(createVendorList(purchasePartyData));

      setTimeout(() => {
        dispatch(loadVendor(purchaseList));
        toast.success("Vendor Added Successfully");
        setCreatePartyModal(false);
        setAddressValidations(false);
        console.log(purchasePartyObj, "purchasePartyObj");
        console.log(purchaseUpdatePartyObj, "purchaseUpdatePartyObj");
      }, 2000);
    } else {
      setAddressValidations(true);
    }
  };
  //create items list
  const updateVendorApi = () => {
    setAddAddressShow(true);
    if (
      !isEmpty(partyModalData.vendorName) &&
      !isEmpty(partyModalData.billingAddress) &&
      !isEmpty(stateData) &&
      !isEmpty(pincode)
    ) {
      setIsVendorButtonDisabled(true);
      setTimeout(() => {
        setIsVendorButtonDisabled(false);
      }, 6000);
      dispatch(updateVendorList(purchaseUpdatePartyData));

      setTimeout(() => {
        dispatch(loadVendor(purchaseList));
        toast.success("Vendor Updated Successfully");
        setCreatePartyModal(false);
      }, 2000);
    } else {
      setAddressValidations(true);
    }
  };

  //purchase State values
  const [columnSettings, setColumnSettings] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [additionalChargesOpen, setAdditionalChargesOpen] = useState(false);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [autoRoundOff, setAutoRoundOff] = useState(false);
  // const [fullyPaid, setFullyPaid] = useState("");
  // const [applyTds, setApplyTds] = useState("");
  // const [tdsList, setTdsList] = useState([]);
  // const [tdsRateModal, setTdsRateModal] = useState(false);
  // const [amountPaidList, setAmountPaidList] = useState([]);
  // const [amountPaid, setAmountPaid] = useState("");
  // const addTdsItem = () => {
  //   setTdsRateModal(true);
  // };
  //serial details
  // const [serialDetailsRows, setSerialDetailsRows] = useState([]);
  const [expandable, setExpandable] = useState(false);
  const [batchDetailsArray, setBatchDetailsArray] = useState([]);
  const [serialModal, setSerialModal] = useState(false);
  const [serialDetailsArray, setSerialDetailsArray] = useState([]);

  const [purchaseData, setPurchaseData] = useState({
    price: true,
    quantity: true,
    travel: true,
    batch: true,
    expiryDate: true,
    mfgDate: false,
  });
  const [notes, setNotes] = useState("");
  const [termsConditions, setTermsConditions] = useState("");

  const [totalSectionData, setTotalSectionData] = useState({
    chargesData: "",
    additionalCharges: "",
    discountPercent: "",
    discountAmount: "",
    autoRoundOffValue: "",
    amountPaid: "",
    totalAmount: "",
    tcsTaxName: "",
    tcsSectionName: "",
    tcsRatePercent: "",
    tdsTaxName: "",
    tdsSectionName: "",
    tdsRatePercent: "",
    chargeId: "",
  });

  //Item create modal
  const [itemModal, setItemModal] = useState(false);
  const [createItemModal, setCreateItemModal] = useState(false);
  const [scanQrModal, setScanQrModal] = useState(false);
  const [itemCategory, setItemCategory] = useState([]);
  // const [quantityShow, setQuantityShow] = useState(false);
  const [pageRender, setPageRender] = useState(false);
  const [purchasePriceModal, setPurchasePriceModal] = useState(false);
  const [purchaseColumn, setPurchaseColumn] = useState(false);

  //create category modal
  const [categoryName, setCategoryName] = useState("");
  const [categoryAdditionalFields, setCategoryAdditionalFields] = useState("");
  const [description, setDescription] = useState("");
  const [shortCode, setShortCode] = useState("");
  const [renderPage, setRenderPage] = useState(false);

  const handleClose = (data) => {
    setCreateItemModal(data);
  };

  const [itemRows, setItemRows] = useState([
    {
      itemName: "",
      itemChecked: "",
      itemNameValue: "",
      itemDescription: "",
      itemCode: "",
      isWithTax: "",
      isWithoutTax: "",
      salesPrice: "",
      purchasePrice: "",
      purchasePriceValue: "",
      discountPrice: "",
      discountPercentage: "",
      taxPercentageValue: "",
      taxValue: "",
      totalAmount: "",
      categoryId: "",
      categoryName: "",
      stockQTY: "",
      quantityCount: 0,
      batchDetails: "",
      createdAt: "",
      createdBy: "",
      customFields: "",
      taxPercentageId: "",
      taxPercentageName: "",
      image: "",
      isProduct: "",
      hsnCode: "",
      isService: "",
      measuringId: "",
      serialDetails: "",
      serialMeasuringId: "",
      updatedAt: "",
      itemUpdateId: "",
      _id: "",
      itemId: "",
      index: "",
      action: "",
      status: "",
    },
  ]);

  const [itemSelectedRows, setItemSelectedRows] = useState([
    {
      itemName: "",
      itemChecked: "",
      itemNameValue: "",
      taxPercentageValue: "",
      itemDescription: "",
      itemCode: "",
      isWithTax: "",
      isWithoutTax: "",
      itemId: "",
      salesPrice: "",
      purchasePrice: "",
      purchasePriceValue: "",
      discountPrice: "",
      discountPercentage: "",
      taxPercentage: "",
      taxValue: "",
      taxPercentageId: "",
      taxPercentageName: "",
      totalAmount: "",
      hsnCode: "",
      categoryId: "",
      categoryName: "",
      stockQTY: "",
      quantityCount: "",
      batchDetails: "",
      createdAt: "",
      createdBy: "",
      customFields: "",
      image: "",
      isProduct: "",
      isService: "",
      measuringId: "",
      serialDetails: "",
      itemUpdateId: "",
      serialMeasuringId: "",
      updatedAt: "",
      _id: "",
      index: "",
      action: "",
      status: "",
    },
  ]);

  const itemsDataTable =
    items_list && items_list.length > 0
      ? items_list.map((data, index) => {
          const categoryName =
            categoryOptions && categoryOptions.length > 0
              ? categoryOptions.find(
                  (category) => category.value === data.categoryId
                )
              : "";

          const categoryNameValue = !isEmpty(categoryName)
            ? categoryName.label
            : "";
          const gstPercentage =
            data.gstPercentageName &&
            data.gstPercentageName.replace(/^%|%$/g, "");
          return {
            index: index + 1,
            itemName: data.itemName,
            itemNameValue: data.itemName,
            itemChecked: "",
            itemDescription: "",
            taxPercentageValue: gstPercentage,
            _id: data._id,
            itemId: data._id,
            isWithTax: data.purchaseWithTax === true ? true : false,
            isWithoutTax: data.purchaseWithTax === false ? true : false,
            itemCode: data.itemCode ? data.itemCode : "--",
            salesPrice: data.salesPrice ? data.salesPrice : "",
            purchasePrice: data.purchasePrice ? data.purchasePrice : "",
            discountPrice: data.discountPrice ? data.discountPrice : "",
            discountPercentage: data.discountPercentage
              ? data.discountPercentage
              : "",
            stockQTY: data.noofStock ? data.noofStock : "--",
            quantityCount: 0,
            batchDetails: data.batchDetails,
            createdAt: data.createdAt,
            createdBy: data.createdBy,
            customFields: data.customFields,
            categoryId: data.categoryId,
            itemUpdateId: "",
            categoryName: data.categoryName,
            categoryNameValue: categoryNameValue,
            taxPercentageId:
              data.gstPercentageId !== null ||
              data.gstPercentageId !== undefined
                ? data.gstPercentageId
                : "66f68f17cf8942d1531c55f4",
            taxPercentageName:
              data.gstPercentageName !== null ||
              data.gstPercentageName !== undefined
                ? data.gstPercentageName
                : "0%",
            serialMeasuringId: data.serialMeasuringId,
            serialMeasuringName: data.serialMeasuringName,
            image: data.image,
            itemCodeValue: data.itemCode,
            salesPriceValue: data.salesPrice,
            purchasePriceValue: data.purchasePrice,
            stockQTYValue: data.noofStock,
            categoryIdValue: data.categoryId,
            hsnCode: data.HSNCode,
            descriptionValue: data.description,
            isProduct: data.isProduct,
            isService: data.isService,
            measuringId: data.measuringId,
            description: data.description,
            serialDetails: data.serialDetails,
            updatedAt: data.updatedAt,
            status: data.status,
          };
        })
      : [];

  useEffect(() => {
    if (itemsDataTable && itemsDataTable.length > 0) {
      setItemRows(itemsDataTable);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items_list]);

  const [itemCreated, setItemCreated] = useState(false);
  const handleItemCreate = (data) => {
    setItemCreated(data);
  };
  //api loader
  useEffect(() => {
    if (itemCreated === true) {
      setItemCreated(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemCreated]);

  // const selectedSerialArray =
  //   serialDetailsArray && itemRows && itemRows.length > 0
  //     ? itemRows.find((data) => data.index === serialDetailsArray.index)
  //     : [];

  // console.log(selectedSerialArray, "selectedSerialArray");
  const handleSaveSerialItems = () => {
    const updatedItems = [...itemRows];

    const item =
      updatedItems &&
      updatedItems.find((data) => data.index === serialDetailsArray.index);
    const itemSelectedValue =
      updatedItems &&
      updatedItems.filter((data) => data.index === serialDetailsArray.index);
    console.log(itemSelectedValue, "itemSelectedValue");
    // Update quantityCount
    item.quantityCount = serialOpenStock;
    item.serialDetails = serialData;
    const itemSelectedArrays =
      itemSelectedValue && itemSelectedValue.length > 0
        ? itemSelectedValue.map((data, index) => {
            const discountedPrice =
              serialOpenStock && data.purchasePrice && data.isWithTax == true
                ? serialOpenStock * Number(data.purchasePriceValue)
                : serialOpenStock && data.purchasePrice
                ? serialOpenStock * Number(data.purchasePrice)
                : serialOpenStock == undefined && data.purchasePrice
                ? Number(data.purchasePrice)
                : 0;
            const discountPriceValue =
              data.discountPrice !== "" ? Number(data.discountPrice) : 0;
            const totalPriceData =
              data.discountPrice !== "" && data.discountPrice > 0
                ? parseFloat(discountedPrice - discountPriceValue)
                : discountedPrice;
            const taxPercentageName =
              data.taxPercentageValue !== ""
                ? data.taxPercentageValue
                : data.taxPercentageName == "None" ||
                  data.taxPercentageName == "Exempted"
                ? 0
                : data.taxPercentageName !== ""
                ? data.taxPercentageName
                : 0;
            const percentageValue = parseFloat(
              totalPriceData * taxPercentageName
            );

            const gstInclusion = Number(100) + Number(taxPercentageName);

            const totalSetAmountData =
              taxPercentageName !== undefined && data.isWithoutTax == true
                ? parseFloat(percentageValue / 100)
                : taxPercentageName !== undefined && data.isWithTax == true
                ? Number(percentageValue) / Number(gstInclusion).toFixed(2)
                : "";
            const purchasePrice =
              data.isWithTax == true
                ? parseFloat(
                    data.quantityCount * data.purchasePriceValue -
                      totalSetAmountData
                  )
                : data.isWithoutTax == true
                ? data.purchasePrice
                : data.purchasePrice;
            const totalPrice =
              totalSetAmountData !== undefined && data.isWithoutTax == true
                ? parseFloat(totalPriceData)
                : data.isWithTax == true && totalSetAmountData !== undefined
                ? Number(purchasePrice) + Number(totalSetAmountData)
                : totalPriceData;

            return {
              index: index + 1,
              itemName: data.itemName,
              itemNameValue: data.itemName,
              itemDescription: data.itemDescription,
              itemChecked: serialOpenStock < 1 ? false : true,
              _id: data._id,
              itemId: data._id,
              itemCode: data.itemCode ? data.itemCode : "--",
              salesPrice: data.salesPrice ? data.salesPrice : "",
              purchasePrice: data.purchasePrice ? purchasePrice : "",
              stockQTY: data.noofStock ? data.noofStock : "--",
              batchDetails: data.batchDetails,
              createdAt: data.createdAt,
              createdBy: data.createdBy,
              customFields: data.customFields,
              categoryId: data.categoryId,
              categoryName: data.categoryName,
              categoryNameValue: data.categoryName,
              taxPercentageId:
                data.taxPercentageId !== null ||
                data.taxPercentageId !== undefined
                  ? data.taxPercentageId
                  : "66f68f17cf8942d1531c55f4",
              taxPercentageName:
                data.taxPercentageName !== null ||
                data.taxPercentageName !== undefined
                  ? data.taxPercentageName
                  : "0%",
              taxPercentageValue: data.taxPercentageValue,
              serialMeasuringId: data.serialMeasuringId,
              serialMeasuringName: data.serialMeasuringName,
              image: data.image,
              itemCodeValue: data.itemCode,
              salesPriceValue: data.salesPrice,
              isWithTax: data.isWithTax ? data.isWithTax : "",
              isWithoutTax: data.isWithoutTax ? data.isWithoutTax : "",
              purchasePriceValue:
                data.purchasePrice && parseFloat(data.purchasePrice).toFixed(2),
              discountPrice: !isUndefined(data.discountPrice)
                ? data.discountPrice
                : 0,
              discountPercentage: !isUndefined(data.discountPercentage)
                ? data.discountPercentage
                : 0,
              taxPercentage: data.taxPercentage,
              taxValue: totalSetAmountData,
              totalAmount: totalPrice && parseFloat(totalPrice).toFixed(2),
              quantityCount: serialOpenStock ? serialOpenStock : 1,
              categoryIdValue: data.categoryId,
              hsnCode: data.hsnCode,
              descriptionValue: data.description,
              isProduct: data.isProduct,
              isService: data.isService,
              measuringId: data.measuringId,
              description: data.description,
              serialDetails: data.serialDetails,
              ramId: data.ramId,
              ramName: data.ramName,
              updatedAt: data.updatedAt,
              status: data.status,
            };
          })
        : [];
    const filteredItemSelectedRows =
      itemSelectedRows.length > 0 && itemSelectedRows[0].itemId !== ""
        ? itemSelectedRows.concat(itemSelectedArrays)
        : itemSelectedArrays;
    const filteredData = Object.values(
      filteredItemSelectedRows.reduce((acc, item) => {
        if (
          !acc[item._id] ||
          acc[item._id].quantityCount < item.quantityCount
        ) {
          acc[item._id] = item;
        }
        return acc;
      }, {})
    );
    setItemSelectedRows(filteredData);
    setSerialModal(false);
    return updatedItems;
  };

  // Helper function to calculate rows
  const calculateRows = (mainDiscountAmount, percent) => {
    const totalPriceItem =
      (itemSelectedRows &&
        itemSelectedRows.length > 0 &&
        itemSelectedRows[0].purchasePrice !== "" &&
        itemSelectedRows.reduce(
          (sum, row) =>
            parseFloat(
              Number(sum) + Number(row.purchasePrice * row.quantityCount)
            ),
          0
        )) ||
      1;
    return itemSelectedRows.map((row) => {
      const quantityValue =
        row.quantityCount !== undefined ? row.quantityCount : 0;
      const price =
        row.quantityCount > 0
          ? parseFloat(row.purchasePrice * quantityValue)
          : Number(row.purchasePrice || 0);
      // const priceValue = price;
      const taxRate = Number(
        row.taxPercentageName || row.taxPercentageValue || 0
      );

      // Default values
      let discountAmount = 0;
      let discountPercentage = 0;
      let amount = 0;

      // If there's no discount, skip discount math
      if (mainDiscountAmount > 0) {
        const rowShare = parseFloat(price / totalPriceItem);
        discountAmount = parseFloat(rowShare * mainDiscountAmount);

        // Clamp to max price
        if (discountAmount > price) discountAmount = price;

        discountPercentage = parseFloat(percent);
        if (discountPercentage > 100) discountPercentage = 100;
      }

      const discountedPrice = parseFloat(price - discountAmount);

      const tax = parseFloat((discountedPrice * taxRate) / 100);
      amount = discountedPrice + tax;

      return {
        ...row,
        discountPrice: discountAmount.toFixed(2),
        discountPercentage: discountPercentage.toFixed(2),
        totalAmount: Math.max(amount, 0).toFixed(2), // Ensure non-negative
        taxValue: tax,
      };
    });
  };

  const discountAmountMandatory =
    itemSelectedRows && itemSelectedRows.length > 0
      ? itemSelectedRows.filter((data) => data.discountPrice > 1)
      : [];

  const handlePurchaseChange = (e) => {
    const { name, value } = e.target;

    const validationRules = {
      // mobileNumber: /^[0-9]*$/, // Only numeric characters allowed
      discountPercent: /^[0-9]\d*\.?\d*$/,
      discountAmount: /^\d*\.?\d*$/,
      autoRoundOffValue: /^\d*\.?\d*$/,
      totalAmount: /^\d*\.?\d*$/,
    };
    if (validationRules[name]) {
      if (validationRules[name].test(value) || value === "") {
        setTotalSectionData({
          ...totalSectionData,
          [name]: value,
        });
      }
    } else {
      setTotalSectionData({
        ...totalSectionData,
        [name]: value,
      });
    }

    if (name === "discountPercent") {
      let percent = value !== "" ? parseFloat(value) : 0;
      percent = Math.min(Math.max(percent, 0), 100);
      const discountPercentageValue =
        totals.totalAmount && percent
          ? parseFloat((totals.totalAmount * percent) / 100)
          : 0;
      setTotalSectionData({
        ...totalSectionData,
        [name]: percent,
        discountAmount:
          discountPercentageValue !== ""
            ? discountPercentageValue.toFixed(2)
            : 0,
      });
      if (discount && discount.value === "Display Before Tax") {
        setItemSelectedRows(calculateRows(discountPercentageValue, percent));
      }
    }
    if (name === "discountAmount") {
      let amount = value;
      amount = Math.min(Math.max(amount, 0), totals.totalAmount);

      const discountAmountValue =
        totals.totalAmount && amount
          ? parseFloat(100 * (amount / totals.totalAmount))
          : 0;

      setTotalSectionData({
        ...totalSectionData,
        [name]: amount,
        discountPercent:
          discountAmountValue !== "" ? discountAmountValue.toFixed(2) : 0,
      });
      if (discount && discount.value === "Display Before Tax") {
        setItemSelectedRows(calculateRows(amount, discountAmountValue));
      }
    }
  };

  //handle item rows change
  const handleItemChange = (e, name, index, data) => {
    const itemList = itemRows;
    if (name == "itemChecked") {
      itemList[index][name] = e.target.checked;
      setItemRows(itemList);
      setRenderPage(!renderPage);

      const selectedIndex = itemSelectedRows.indexOf(data);
      let newSelecteds = [];
      if (e.target.checked === true) {
        if (selectedIndex === -1) {
          newSelecteds = newSelecteds.concat(itemSelectedRows, data);
        }
      } else {
        newSelecteds = newSelecteds.concat(itemSelectedRows.slice(0, -1));
      }

      const itemSelectedFilteredRows =
        newSelecteds && newSelecteds.length > 0
          ? newSelecteds.filter((data) => !isEmpty(data.itemName))
          : [];

      const itemSelectedArrays =
        newSelecteds &&
        itemSelectedFilteredRows &&
        itemSelectedFilteredRows.length > 0
          ? itemSelectedFilteredRows.map((data, index) => {
              const gstPercentage =
                data.taxPercentageName !== undefined
                  ? data.taxPercentageName.replace(/^%|%$/g, "")
                  : 0;
              const discountedPrice =
                serialOpenStock && data.purchasePrice && data.isWithTax == true
                  ? serialOpenStock * Number(data.purchasePriceValue)
                  : serialOpenStock && data.purchasePrice
                  ? serialOpenStock * Number(data.purchasePrice)
                  : serialOpenStock == undefined && data.purchasePrice
                  ? Number(data.purchasePrice)
                  : 0;
              const discountPriceValue =
                data.discountPrice !== "" ? Number(data.discountPrice) : 0;
              const totalPriceData =
                data.discountPrice !== "" && data.discountPrice > 0
                  ? parseFloat(discountedPrice - discountPriceValue)
                  : discountedPrice;
              const taxPercentageName =
                data.taxPercentageValue !== ""
                  ? data.taxPercentageValue
                  : data.taxPercentageName == "None" ||
                    data.taxPercentageName == "Exempted"
                  ? 0
                  : data.taxPercentageName !== ""
                  ? data.taxPercentageName
                  : 0;
              const percentageValue = parseFloat(
                totalPriceData * taxPercentageName
              );

              const gstInclusion = Number(100) + Number(taxPercentageName);

              const totalSetAmountData =
                taxPercentageName !== undefined && data.isWithoutTax == true
                  ? parseFloat(percentageValue / 100)
                  : taxPercentageName !== undefined && data.isWithTax == true
                  ? Number(percentageValue) / Number(gstInclusion).toFixed(2)
                  : "";
              const purchasePrice =
                data.isWithTax == true
                  ? parseFloat(
                      data.quantityCount * data.purchasePriceValue -
                        totalSetAmountData
                    )
                  : data.isWithoutTax == true
                  ? data.purchasePrice
                  : data.purchasePrice;
              const totalPrice =
                totalSetAmountData !== undefined && data.isWithoutTax == true
                  ? parseFloat(totalPriceData)
                  : data.isWithTax == true && totalSetAmountData !== undefined
                  ? Number(purchasePrice) + Number(totalSetAmountData)
                  : totalPriceData;
              //  data.quantityCount = parseInt(data.quantityCount + 1)
              return {
                index: index + 1,
                itemName: data.itemName,
                itemNameValue: data.itemName,
                itemChecked: true,
                itemDescription: data.itemDescription,
                _id: data._id,
                itemCode: data.itemCode ? data.itemCode : "--",
                salesPrice: data.salesPrice ? data.salesPrice : 0,
                purchasePrice: data.purchasePrice ? purchasePrice : "",
                stockQTY: data.noofStock ? data.noofStock : "--",
                batchDetails: data.batchDetails,
                createdAt: data.createdAt,
                createdBy: data.createdBy,
                customFields: data.customFields,
                categoryId: data.categoryId,
                categoryName: data.categoryName,
                categoryNameValue: data.categoryName,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                purchasePriceValue: data.purchasePrice
                  ? data.purchasePrice
                  : "",
                isWithTax: data.isWithTax ? data.isWithTax : "",
                isWithoutTax: data.isWithoutTax ? data.isWithoutTax : "",
                taxPercentageValue: gstPercentage,
                serialMeasuringId: data.serialMeasuringId,
                serialMeasuringName: data.serialMeasuringName,
                image: data.image,
                itemCodeValue: data.itemCode,
                salesPriceValue: data.salesPrice,
                // purchasePriceValue: data.purchasePrice,
                discountPrice: !isUndefined(data.discountPrice)
                  ? data.discountPrice
                  : 0,
                discountPercentage: !isUndefined(data.discountPercentage)
                  ? data.discountPercentage
                  : 0,
                taxPercentage: data.taxPercentage,
                taxValue: totalSetAmountData,
                totalAmount: totalPrice,
                quantityCount: data.quantityCount ? data.quantityCount : 1,
                categoryIdValue: data.categoryId,
                hsnCode: data.hsnCode,
                descriptionValue: data.description,
                isProduct: data.isProduct,
                isService: data.isService,
                measuringId: data.measuringId,
                description: data.description,
                serialDetails: data.serialDetails,
                updatedAt: data.updatedAt,
                status: data.status,
              };
            })
          : [];

      setItemSelectedRows(itemSelectedArrays);
    }
  };

  const removeItemsData = (index) => {
    // const array = itemSelectedRows;
    // if (index !== 0) {
    //   if (index > -1) {
    //     array.splice(index, 1);
    //   }
    // }
    const array = [...itemSelectedRows];
    array.splice(index, 1); // Remove the row at the specified index
    setItemSelectedRows(array);

    setPageRender(!pageRender);
  };

  //item Selected on change
  const itemSelectedChange = (e, name, index) => {
    var itemList = itemSelectedRows;
    if (name == "itemDescription") {
      e = e.target.value;
      itemList[index][name] = e;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "taxPercentageId") {
      // const gstPercentage = itemList[index].taxPercentageName.replace(
      //   /^%|%$/g,
      //   ""
      // );
      // const gstPercentageId =
      //   e &&
      //   recordsMetaData &&
      //   recordsMetaData.gstPercentageOptions.find((data) => data.value === e);

      // const gstPercentage =
      //   gstPercentageId.label == "None" || gstPercentageId.label == "Exempted"
      //     ? 0
      //     : gstPercentageId.label.replace(/^%|%$/g, "");

      let gstPercentage = 0;
      const gstPercentageId =
        e &&
        recordsMetaData &&
        recordsMetaData.gstPercentageOptions.find((data) => data.value === e);

      if (gstPercentageId?.label) {
        gstPercentage = ["None", "Exempted"].includes(gstPercentageId.label)
          ? 0
          : gstPercentageId.label.replace(/^%|%$/g, "");
      }

      const totalAmount =
        !isUndefined(itemList[index].quantityCount) &&
        itemList[index].purchasePriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].purchasePriceValue
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].purchasePriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].purchasePriceValue
          : // : isEmpty(itemList[index].purchasePriceValue) &&
          //   itemList[index].quantityCount &&
          //   itemList[index].isWithTax == true
          // ? itemList[index].quantityCount
          !isUndefined(itemList[index].quantityCount) &&
            itemList[index].purchasePrice
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].purchasePrice
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].purchasePrice
          ? itemList[index].purchasePrice
          : 0;

      const totalSetAmountTotal = itemList[index].discountPrice
        ? parseFloat(totalAmount - itemList[index].discountPrice)
        : totalAmount;

      const gstInclusion = Number(100) + Number(gstPercentage);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalSetAmountTotal * gstPercentage) / Number(gstInclusion)
          : parseFloat((totalSetAmountTotal * gstPercentage) / 100);
      const purchasePrice =
        itemList[index].isWithTax == true &&
        (itemList[index].quantityCount !== undefined ||
          itemList[index].quantityCount !== "")
          ? parseFloat(totalSetAmountTotal - totalSetAmountData)
          : // : itemList[index].isWithTax == true
            // ? parseFloat(itemList[index].purchasePriceValue - totalSetAmountData)
            itemList[index].purchasePrice;
      const totalSetAmount =
        itemList[index].isWithTax == true
          ? parseFloat(totalAmount)
          : parseFloat(totalSetAmountData + totalAmount);
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;

      const purchasePriceValue = itemList[index].purchasePriceValue;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      itemList[index]["purchasePrice"] =
        purchasePrice && parseFloat(purchasePrice).toFixed(2);
      itemList[index]["purchasePriceValue"] = purchasePriceValue;
      itemList[index]["taxPercentageId"] = e;
      itemList[index]["taxPercentageName"] = gstPercentage;
      itemList[index]["taxPercentageValue"] = gstPercentage;
      itemList[index]["taxValue"] = totalSetAmountData;
      itemList[index]["totalAmount"] = parseFloat(totalSetAmount).toFixed(2);
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "purchasePrice") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(itemList[index].quantityCount) && e
          ? itemList[index].quantityCount * e
          : isUndefined(itemList[index].quantityCount) && e
          ? e
          : // : isEmpty(e) && itemList[index].quantityCount
            // ? itemList[index].quantityCount
            0;

      const discountPrice =
        totalAmountData !== "" && itemList[index].discountPercentage !== 0
          ? parseFloat(
              (itemList[index].discountPercentage * totalAmountData) / 100
            )
          : itemList[index].discountPrice
          ? parseFloat(itemList[index].discountPrice)
          : 0;
      const discountPercentage = itemList[index].discountPercentage
        ? parseFloat(itemList[index].discountPercentage)
        : 0;

      const totalAmountPrice =
        itemList[index].discountPrice &&
        parseFloat(itemList[index].discountPrice) > 0
          ? parseFloat(totalAmountData - discountPrice)
          : parseFloat(totalAmountData);
      const totalTaxSetAmount = itemList[index].taxPercentageValue
        ? parseFloat(itemList[index].taxPercentageValue * totalAmountPrice)
        : parseFloat(itemList[index].taxPercentageName * totalAmountPrice);
      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? parseFloat(totalTaxSetAmount / gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);
      const taxPercentageIdValue = itemList[index].taxPercentageId;
      const taxPercentageNameValue = itemList[index].taxPercentageName;

      const totalAmountDetails =
        itemList[index].isWithTax == true && totalSetAmountData
          ? parseFloat(totalAmountData + totalSetAmountData)
          : itemList[index].isWithoutTax == true && totalSetAmountData
          ? parseFloat(totalSetAmountData + totalAmountData)
          : itemList[index].isWithoutTax == "" && totalSetAmountData
          ? parseFloat(totalSetAmountData + totalAmountData)
          : totalAmountPrice;
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;
      itemList[index][name] = e && parseFloat(e);
      // itemList[index][name] = e && parseFloat(e).toFixed(2);
      itemList[index]["purchasePriceValue"] = e;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      itemList[index]["discountPercentage"] = discountPercentage;
      itemList[index]["discountPrice"] = discountPrice;
      itemList[index]["taxPercentageId"] = taxPercentageIdValue;
      itemList[index]["taxPercentageNameValue"] = taxPercentageNameValue;
      itemList[index]["totalAmount"] =
        parseFloat(totalAmountDetails).toFixed(2);
      itemList[index]["taxValue"] = totalSetAmountData;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "quantityCount") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(e) &&
        itemList[index].purchasePriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(e * itemList[index].purchasePriceValue)
          : isUndefined(e) &&
            itemList[index].purchasePriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].purchasePriceValue
          : // : isEmpty(itemList[index].purchasePriceValue) &&
          //   e &&
          //   itemList[index].isWithTax == true
          // ? e
          !isUndefined(e) && itemList[index].purchasePrice
          ? e * itemList[index].purchasePrice
          : isUndefined(e) && itemList[index].purchasePrice
          ? itemList[index].purchasePrice
          : 0;
      const discountPrice =
        itemList[index].discountPrice !== ""
          ? parseFloat(itemList[index].discountPrice)
          : 0;
      const discountTaxedPrice = parseFloat(totalAmountData - discountPrice);
      const totalTaxSetAmount =
        discountPrice !== "" && itemList[index].taxPercentageName !== null
          ? parseFloat(itemList[index].taxPercentageName) * discountTaxedPrice
          : parseFloat(itemList[index].taxPercentageName) * totalAmountData;
      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalTaxSetAmount) / Number(gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);
      const purchasePrice =
        itemList[index].isWithTax == true && e !== ""
          ? parseFloat(
              itemList[index].purchasePriceValue * e - totalSetAmountData
            )
          : itemList[index].isWithTax == true
          ? itemList[index].purchasePrice
          : parseFloat(itemList[index].purchasePrice);
      const totalAmountDetails =
        itemList[index].isWithTax == true && totalSetAmountData
          ? parseFloat(discountTaxedPrice)
          : itemList[index].isWithoutTax == true && totalSetAmountData
          ? parseFloat(totalSetAmountData + discountTaxedPrice)
          : discountTaxedPrice;

      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;

      // const purchasePrice = itemList[index].purchasePrice;
      itemList[index][name] = e;
      itemList[index]["purchasePrice"] =
        purchasePrice && parseFloat(purchasePrice).toFixed(2);
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      itemList[index]["totalAmount"] =
        totalAmountDetails && parseFloat(totalAmountDetails).toFixed(2);
      itemList[index]["taxValue"] = totalSetAmountData;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "discountPercentage") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(itemList[index].quantityCount) &&
        itemList[index].purchasePriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].purchasePriceValue
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].purchasePriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].purchasePriceValue
          : !isUndefined(itemList[index].quantityCount) &&
            itemList[index].purchasePrice
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].purchasePrice
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].purchasePrice
          ? itemList[index].purchasePrice
          : 0;
      const discountPrice = (e * totalAmountData) / 100;

      const discountTaxedPrice = parseFloat(totalAmountData - discountPrice);
      const totalTaxSetAmount = itemList[index].taxPercentageValue
        ? parseFloat(itemList[index].taxPercentageValue * discountTaxedPrice)
        : parseFloat(itemList[index].taxPercentageName * discountTaxedPrice);

      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalTaxSetAmount) / Number(gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);

      const totalAmount =
        itemList[index].isWithTax == true
          ? parseFloat(discountTaxedPrice)
          : parseFloat(totalSetAmountData + discountTaxedPrice);
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;
      const purchasePriceValue = itemList[index].purchasePriceValue;
      itemList[index][name] = e;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;
      itemList[index]["purchasePriceValue"] = purchasePriceValue;
      itemList[index]["discountPrice"] = discountPrice;
      itemList[index]["totalAmount"] = parseFloat(totalAmount).toFixed(2);
      itemList[index]["taxValue"] =
        totalSetAmountData && parseFloat(totalSetAmountData);
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "discountPrice") {
      e = e.target.value;
      const totalAmountData =
        !isUndefined(itemList[index].quantityCount) &&
        itemList[index].purchasePriceValue &&
        itemList[index].isWithTax == true
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].purchasePriceValue
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].purchasePriceValue &&
            itemList[index].isWithTax == true
          ? itemList[index].purchasePriceValue
          : !isUndefined(itemList[index].quantityCount) &&
            itemList[index].purchasePrice
          ? parseFloat(
              itemList[index].quantityCount * itemList[index].purchasePrice
            )
          : isUndefined(itemList[index].quantityCount) &&
            itemList[index].purchasePrice
          ? itemList[index].purchasePrice
          : 0;

      const discountTaxedPrice = parseFloat(totalAmountData - e);
      const discountPercentage = (e * 100) / totalAmountData;
      const totalTaxSetAmount = itemList[index].taxPercentageValue
        ? parseFloat(itemList[index].taxPercentageValue * discountTaxedPrice)
        : parseFloat(itemList[index].taxPercentageName * discountTaxedPrice);

      const gstInclusion =
        Number(100) + Number(itemList[index].taxPercentageValue);
      const totalSetAmountData =
        itemList[index].isWithTax == true
          ? Number(totalTaxSetAmount) / Number(gstInclusion)
          : parseFloat(totalTaxSetAmount / 100);

      const totalAmount =
        itemList[index].isWithTax == true
          ? parseFloat(discountTaxedPrice)
          : parseFloat(totalSetAmountData + discountTaxedPrice);
      const withTax = itemList[index].isWithTax;
      const withoutTax =
        itemList[index].isWithTax == true
          ? false
          : itemList[index].isWithoutTax;
      const purchasePriceValue = itemList[index].purchasePriceValue;
      itemList[index][name] = e;
      itemList[index]["isWithTax"] = withTax;
      itemList[index]["isWithoutTax"] = withoutTax;

      itemList[index]["purchasePriceValue"] = purchasePriceValue;
      itemList[index]["discountPercentage"] =
        discountPercentage !== ""
          ? parseFloat(discountPercentage).toFixed(2)
          : discountPercentage;
      itemList[index]["totalAmount"] = parseFloat(totalAmount).toFixed(2);
      itemList[index]["taxValue"] = totalSetAmountData;
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
    if (name == "totalAmount") {
      e = e.target.value;
      itemList[index][name] = e;
      // itemList[index][name] = e
      setItemSelectedRows(itemList);
      setRenderPage(!renderPage);
    }
  };

  const [itemSearch, setItemSearch] = useState("");
  const [itemCategoryModal, setItemCategoryModal] = useState(false);
  const handleItemSearch = (event) => {
    const filteredRows = itemsDataTable
      .filter((row) =>
        row.itemNameValue
          .toLowerCase()
          .includes(event.target.value.toLowerCase())
      )
      .filter((item, index, self) => self.indexOf(item) === index); // Remove duplicates
    setItemSearch(event.target.value);
    setItemRows(filteredRows);
  };

  //Calculate totals
  const calculateTotals = (rows) => {
    let salesPrice = 0;
    let discountPrice = 0;
    let totalAmount = 0;
    let taxValue = 0;

    rows.forEach((row) => {
      salesPrice += parseFloat(row.salesPrice) || 0;
      discountPrice += parseFloat(row.discountPrice) || 0;
      totalAmount += parseFloat(row.totalAmount) || 0;
      taxValue +=
        row.taxValue ||
        // ? parseFloat(row.taxValue * row.quantityCount)
        // : parseFloat(row.taxValue)
        0;
    });

    return { salesPrice, discountPrice, totalAmount, taxValue };
  };

  const [totals, setTotals] = React.useState({
    salesPrice: 0,
    discountPrice: 0,
    totalAmount: 0,
    taxValue: 0,
  });

  useEffect(() => {
    // if(itemSelected === true) {

    const newTotals = calculateTotals(itemSelectedRows);
    setTotals(newTotals);
    // }
  }, [itemSelectedRows, renderPage]);

  const taxData =
    itemSelectedRows.length > 0 &&
    itemSelectedRows[0].itemId &&
    itemSelectedRows.reduce((acc, item) => {
      // const taxValueList =
      //   item.taxPercentageName && item.taxPercentageName.charAt(item.taxPercentageName - 1);
      const taxValue =
        item.taxPercentageName && item.taxPercentageName.replace("%", "");
      const taxValueArray = taxValue && taxValue;

      item.taxPercentageName = taxValueArray;
      if (!acc[item.taxPercentageName]) {
        acc[item.taxPercentageName] = { count: 0, totalSum: 0 };
      }
      acc[item.taxPercentageName].count += 1;
      acc[item.taxPercentageName].totalSum += item.taxValue;
      return acc;
    }, {});

  // Common taxes (appear more than once) with their total sum
  const commonTaxes =
    taxData &&
    Object.keys(taxData)
      .filter((tax) => taxData[tax].count > 1)
      .map((tax) => {
        return {
          tax: Number(tax),
          totalSum: taxData[tax].totalSum,
        };
        // totalSum: parseFloat(taxData[tax].totalSum).toFixed(2),
      });

  // Unique taxes (appear only once)
  const uniqueTaxes =
    taxData &&
    Object.keys(taxData)
      .filter((tax) => taxData[tax].count === 1)
      .map((tax) => {
        return {
          tax: Number(tax),
          totalSum: taxData[tax].totalSum,
          // totalSum: parseFloat(taxData[tax].totalSum).toFixed(2),
        };
      });

  //category api integrations
  const [isCategoryButtonDisabled, setIsCategoryButtonDisabled] =
    useState(false);
  const [categoryValidations, setCategoryValidations] = useState(false);
  const createCategory = () => {
    if (!isEmpty(categoryName)) {
      setIsCategoryButtonDisabled(true);
      setTimeout(() => {
        setIsCategoryButtonDisabled(false);
      }, 6000);
      const categoryList = {
        categoryName: categoryName,
        organizationId: organizationId,
        shortCode: shortCode,
        description: description,
        createdBy: !isEmpty(userNameDetails) ? userNameDetails.user._id : "",
      };

      dispatch(createCategoryList(categoryList));
      setTimeout(() => {
        dispatch(loadCategory(purchaseList));
        setItemCategoryModal(false);
        toast.success("Category Created Successfully");
      }, 1000);
    } else {
      setCategoryValidations(true);
    }
  };

  //Serialisation
  const [serialOpenStock, setSerialOpenStock] = useState("");
  const [serialData, setSerialData] = useState([
    {
      serialNo: "",
    },
  ]);

  const addSerialData = () => {
    setSerialData([
      ...serialData,
      {
        serialNo: "",
      },
    ]);
    // setSerialDataAdd(true);
    setPageRender(!pageRender);
  };

  const removeSerialData = (index) => {
    const array = serialData;
    if (index !== 0) {
      if (index > -1) {
        array.splice(index, 1);
        setSerialOpenStock(array.length);
      }
    }
    setPageRender(!pageRender);
  };

  const handleSerialDataChange = (e, name, index) => {
    var fieldList = serialData;
    if (name === "serialNo") {
      fieldList[index][name] = e.target.value;
      setSerialData(fieldList);

      // if (fieldList.length > 0 && !isEmpty(fieldList[0].serialNo)) {
      setSerialOpenStock(fieldList.length);
      // }
      setPageRender(!pageRender);
    }
  };

  //tds & tcs

  const [pageRouting, setPageRouting] = useState(false);

  //settings States data
  const [invoiceShow, setInvoiceShow] = useState(false);
  const [settingsFieldModal, setSettingsFieldModal] = useState(false);
  const [prefixValidations, setPrefixValidations] = useState(false);
  const [purchaseSettings, setPurchaseSettings] = useState({
    prefix: "Prefix",
    seqNo: "",
  });

  const handleChange = (e) => {
    setPurchaseSettings({
      ...purchaseSettings,
      [e.target.name]: e.target.value,
    });
  };

  // const handleOk = () => {
  //   setSettingsFieldModal(false);
  // };
  const handleCancel = () => {
    setSettingsFieldModal(false);
  };

  //Image upload
  const getBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      // reader.onerror = (error) => reject(error);
    });

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [fileList, setFileList] = useState([]);
  const [updatePreviewImage, setUpdatePreviewImage] = useState("");

  const handlePreview = async (file) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setPreviewImage(file.url || file.preview);
    setPreviewOpen(true);
    console.log(previewOpen, "previewOpen");
  };

  const handleImageChange = ({ fileList: newFileList }) => {
    var fileArrayDetails =
      newFileList && newFileList.length > 0 ? newFileList[0].originFileObj : "";
    // var teamUploadValue = fileList;
    var formData = new FormData();
    formData.append("file", fileArrayDetails);

    setTimeout(() => {
      api
        .post(`/img/upload`, formData)
        .then(async (res) => {
          if (res && res.data) {
            // teamUploadValue.push(res.data);
            // toast.success("Image Uploaded successfully");
            await setFileList([res.data.file]);
          }
        })
        .catch((error) => {
          toast.error(
            `${
              !isEmpty(error) && error.response && error.response.data
                ? error.response.data.error
                : ""
            }`
          );
        });
    }, 1000);
  };

  //upload btn
  const uploadButton = (
    <button
      style={{
        border: 0,
        background: "none",
      }}
      type="button"
    >
      <PlusOutlined />
      <div
        style={{
          marginTop: 8,
          fontFamily: "Poppins",
          fontSize: "12px",
        }}
      >
        Add Signature
      </div>
    </button>
  );

  const roundOffFinalValues = totalSectionData.autoRoundOffValue
    ? parseFloat(totalSectionData.autoRoundOffValue)
    : "";
  const additionalChargesFinalValues = totalSectionData.additionalCharges
    ? parseFloat(totalSectionData.additionalCharges)
    : "";
  const dicountAmountValues = totalSectionData.discountAmount
    ? parseFloat(totalSectionData.discountAmount)
    : "";
  //Po net amount
  const discountFinalAmount =
    autoRoundOffMethod.value == "reduce" &&
    (additionalChargesFinalValues == "" ||
      totalSectionData.additionalCharges == null)
      ? parseFloat(totals.totalAmount - roundOffFinalValues)
      : autoRoundOffMethod.value == "reduce" &&
        (additionalChargesFinalValues !== "" ||
          additionalChargesFinalValues !== null)
      ? parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues -
            roundOffFinalValues
        )
      : additionalChargesFinalValues == ""
      ? parseFloat(totals.totalAmount + roundOffFinalValues)
      : autoRoundOffMethod.value == "add" &&
        additionalChargesFinalValues !== "" &&
        roundOffFinalValues !== ""
      ? parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues +
            roundOffFinalValues
        )
      : autoRoundOffMethod.value == "add" &&
        (additionalChargesFinalValues === "" ||
          additionalChargesFinalValues === null) &&
        (roundOffFinalValues === "" || roundOffFinalValues === null)
      ? parseFloat(totals.totalAmount)
      : autoRoundOffMethod.value == "add" &&
        (additionalChargesFinalValues !== "" ||
          additionalChargesFinalValues !== null) &&
        (roundOffFinalValues === "" || roundOffFinalValues === null)
      ? parseFloat(totals.totalAmount + additionalChargesFinalValues)
      : autoRoundOffMethod.value == "add" &&
        (additionalChargesFinalValues === "" ||
          additionalChargesFinalValues === null) &&
        (roundOffFinalValues !== "" || roundOffFinalValues !== null)
      ? parseFloat(totals.totalAmount + roundOffFinalValues)
      : parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues +
            roundOffFinalValues
        );
  const roundOffFinalWithTotal =
    autoRoundOffMethod.value == "reduce"
      ? parseInt(totals.totalAmount - roundOffFinalValues)
      : parseInt(totals.totalAmount + roundOffFinalValues);

  const netAmount =
    itemSelectedRows &&
    itemSelectedRows.length > 0 &&
    (totalSectionData.additionalCharges == "" ||
      totalSectionData.additionalCharges == null) &&
    (totalSectionData.autoRoundOffValue == "" ||
      totalSectionData.autoRoundOffValue == null) &&
    (totalSectionData.discountAmount == "" ||
      totalSectionData.discountAmount == null)
      ? totals.totalAmount
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue == "" &&
        totalSectionData.discountAmount != "" &&
        discount.value === "Display Before Tax"
      ? parseFloat(discountFinalAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue == "" &&
        totalSectionData.discountAmount != "" &&
        discount.value !== "Display Before Tax"
      ? parseFloat(discountFinalAmount - totalSectionData.discountAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges !== "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value === "Display Before Tax"
      ? parseFloat(discountFinalAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges !== "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value !== "Display Before Tax"
      ? parseFloat(discountFinalAmount - totalSectionData.discountAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value === "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges == "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount !== "" &&
        discount.value !== "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal - totalSectionData.discountAmount)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges !== "" &&
        totalSectionData.autoRoundOffValue !== "" &&
        totalSectionData.discountAmount == ""
      ? discountFinalAmount
      : itemSelectedRows.length > 0 &&
        isEmpty(totalSectionData.additionalCharges) &&
        totalSectionData.autoRoundOffValue !== "" &&
        isEmpty(totalSectionData.discountAmount)
      ? roundOffFinalWithTotal
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        totalSectionData.discountAmount !== "" &&
        discount.value === "Display Before Tax"
      ? parseFloat(totals.totalAmount + additionalChargesFinalValues)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        totalSectionData.discountAmount !== "" &&
        discount.value !== "Display Before Tax"
      ? parseFloat(
          totals.totalAmount +
            additionalChargesFinalValues -
            dicountAmountValues
        )
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        isEmpty(totalSectionData.discountAmount)
      ? parseFloat(totals.totalAmount + additionalChargesFinalValues)
      : itemSelectedRows.length > 0 &&
        totalSectionData.additionalCharges &&
        !isEmpty(updatedData) &&
        isEmpty(totalSectionData.autoRoundOffValue) &&
        isEmpty(totalSectionData.discountAmount)
      ? parseInt(totals.totalAmount + totalSectionData.additionalCharges)
      : itemSelectedRows.length > 0 &&
        isEmpty(totalSectionData.additionalCharges) &&
        totalSectionData.autoRoundOffValue !== "" &&
        !isEmpty(totalSectionData.discountAmount) &&
        discount.value === "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal)
      : itemSelectedRows.length > 0 &&
        isEmpty(totalSectionData.additionalCharges) &&
        totalSectionData.autoRoundOffValue !== "" &&
        !isEmpty(totalSectionData.discountAmount) &&
        discount.value !== "Display Before Tax"
      ? parseInt(roundOffFinalWithTotal - dicountAmountValues)
      : 0;
  // const totalBalanceAmount =
  //   netAmount && (amountPaid !== null || amountPaid !== "")
  //     ? parseFloat(netAmount - amountPaid)
  //     : 0;
  // const fullyPaidValue =
  //   fullyPaid == "" ? false : fullyPaid == false ? false : false;
  const totalAmountRoundoff = Math.round(netAmount);
  // const withAutoRoundoffAmount =
  //   autoRoundOff === true && parseFloat(totalAmountRoundoff - netAmount);

  //Po add api payloads
  const purchaseOrdersListData = {
    vendorId: partyModalData._id,
    organizationId: organizationId,
    poNo: poNo,
    poDate: poDate,
    isIGST: stateId !== partyModalData.billingState ? true : "false",
    financialyearId: financialyearId,
    orginvoiceNo: orgInvoiceNo,
    isType: !isEmpty(prefixValue) ? "isPurchaseOrder" : "",
    povalidDate: validDate,
    paymentTerms: paymentTerms,
    items:
      itemSelectedRows.length > 0
        ? itemSelectedRows.map((data) => {
            if (data.serialDetails && data.serialDetails.length > 0) {
              return {
                serialDetails:
                  data.serialDetails.length > 0
                    ? data.serialDetails.map((serial) => {
                        return {
                          serialNo: serial.serialNo,
                          date: serial.date,
                          // _id: serial._id,
                        };
                      })
                    : [],
                // itemName: data.itemName,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                qty: data.quantityCount && parseFloat(data.quantityCount),
                itemId: data._id,
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                priceofitem:
                  data.purchasePrice && parseFloat(data.purchasePrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                tax: data.taxValue,
                amount: data.totalAmount && parseFloat(data.totalAmount),
              };
            } else if (
              (updatedData !== undefined &&
                data.batchDetails &&
                data.batchDetails.length > 0) ||
              (data.batchDetails && data.batchDetails.length > 0)
            ) {
              return {
                batchId:
                  updatedData !== undefined &&
                  updatedData.items &&
                  updatedData.items.length > 0
                    ? data.batchDetails
                    : data.batchDetails.length > 0
                    ? data.batchDetails[0]._id
                    : [],
                // itemName: data.itemName,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                itemId: data._id,
                qty: data.quantityCount && parseFloat(data.quantityCount),
                priceofitem:
                  data.purchasePrice && parseFloat(data.purchasePrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                tax: data.taxValue,
                amount: data.totalAmount && parseFloat(data.totalAmount),

                // totalAmount: data.totalAmount,
              };
            } else {
              return {
                itemId: data._id,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                qty: data.quantityCount && parseFloat(data.quantityCount),
                priceofitem:
                  data.purchasePrice && parseFloat(data.purchasePrice),
                discount: data.discountPrice && parseFloat(data.discountPrice),
                tax:
                  data.taxValue !== null || !isEmpty(data.taxValue)
                    ? data.taxValue
                    : 0,
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                amount: data.totalAmount && parseFloat(data.totalAmount),
              };
            }
          })
        : [],
    subtotalamount:
      itemSelectedRows && itemSelectedRows.length > 0 ? totals.totalAmount : 0,
    subtotaldiscount:
      itemSelectedRows && itemSelectedRows.length > 0
        ? totals.discountPrice
        : 0,
    // totaltaxableValue:
    //   itemSelectedRows && itemSelectedRows.length > 0 ? totals.salesPrice : 0,
    subtotaltax:
      itemSelectedRows && itemSelectedRows.length > 0 ? totals.taxValue : 0,
    charges:
      totalSectionData.additionalCharges !== ""
        ? [
            {
              chargeName: totalSectionData.chargesData,
              chargeAmount: totalSectionData.additionalCharges,
            },
          ]
        : [],
    discountPercentage: totalSectionData.discountPercent,
    discountAmount: totalSectionData.discountAmount,
    totalAmount: netAmount,
    authorizedsignatur: fileList && fileList.length > 0 ? fileList[0] : "",
    notes: notes,
    termsandconditions: termsConditions,
    // amountreceived:
    //   fullyPaid === true
    //     ? netAmount
    //     : amountPaid && fullyPaidValue === false
    //     ? parseFloat(amountPaid)
    //     : "null",
    // amountreceivedmode: amountPaidList.value,
    // accountId:
    //   amountPaidList.value !== "66c9bd5ab3fca462ca48a87e"
    //     ? accountDetails.value
    //     : "",
    // amountreceivedmode: amountPaidList.value,
    // balanceAmount:
    //   fullyPaid === true ? 0 : totalBalanceAmount > 0 ? totalBalanceAmount : 0,
    // isTcs: applyTcs === true ? applyTcs : false,
    // tcsRate: applyTcs === true ? tcsAmount : 0,
    // markasfullypaid: fullyPaid === true ? true : "false",
    isautoroundoffadd:
      autoRoundOff === false && autoRoundOffMethod.value == "add"
        ? true
        : "false",
    isautoroundoffreduce:
      autoRoundOff === false && autoRoundOffMethod.value == "reduce"
        ? true
        : "false",
    autoroundoff: autoRoundOff === true ? true : "false",
    autoroundoffamount:
      autoRoundOff === false && totalSectionData.autoRoundOffValue !== ""
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : autoRoundOff === true && totalSectionData.autoRoundOffValue !== 0
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : // : autoRoundOff === true && withAutoRoundoffAmount !== 0 && totalSectionData.autoRoundOffValue !== ""
          // ? withAutoRoundoffAmount
          // : autoRoundOff === true && withAutoRoundoffAmount == 0
          // ? "0"
          "0",
    displayBeforeTax:
      discount && discount.value === "Display Before Tax" ? true : false,
    displayAfterTax:
      discount && discount.value === "Display After Tax" ? true : false,
    createdBy: userId,
  };

  //update objects
  const purchaseUpdateOrdersListData = {
    poId: partyModalData._id,
    vendorId: partyModalData.vendorId,
    organizationId: organizationId,
    financialyearId: financialyearId,
    poNo: poNo,
    poDate: poDate,
    povalidDate: validDate,
    orginvoiceNo: orgInvoiceNo,
    paymentTerms: paymentTerms,
    items:
      itemSelectedRows.length > 0
        ? itemSelectedRows.map((data) => {
            if (data.serialDetails && data.serialDetails.length > 0) {
              return {
                itemId: data.itemId,
                _id: data.itemUpdateId,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                qty: data.quantityCount && parseFloat(data.quantityCount),
                priceofitem: parseFloat(data.purchasePrice),
                discount: data.discountPrice,
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                // discountPercentage:
                //   data.discountPercentage && parseFloat(data.discountPercentage),
                // taxId: data.taxPercentageId,
                tax:
                  data.taxValue !== null || !isEmpty(data.taxValue)
                    ? data.taxValue
                    : 0,
                amount: parseFloat(data.totalAmount),
                serialDetails: data.serialDetails ? data.serialDetails : [],

                // totalAmount: parseFloat(data.totalAmount),
              };
            } else if (data.batchDetails && data.batchDetails.length > 0) {
              return {
                itemId: data.itemId,
                _id: data.itemUpdateId,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                qty: data.quantityCount && parseFloat(data.quantityCount),
                priceofitem: parseFloat(data.purchasePrice),
                discount: data.discountPrice,
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                tax:
                  data.taxValue !== null || !isEmpty(data.taxValue)
                    ? data.taxValue
                    : 0,
                amount: parseFloat(data.totalAmount),
                batchId:
                  data.batchDetails.length > 0
                    ? data.batchDetails[0]._id
                    : updatedData !== undefined &&
                      data.batchDetails &&
                      data.batchDetails
                    ? data.batchDetails
                    : [],

                // totalAmount: parseFloat(data.totalAmount),
              };
            } else {
              return {
                itemId: data.itemId,
                _id: data.itemUpdateId,
                hsn: data.hsnCode ? data.hsnCode : "--",
                isIGST: stateId !== partyModalData.billingState ? true : false,
                qty: data.quantityCount && parseFloat(data.quantityCount),
                priceofitem: parseFloat(data.purchasePrice),
                discount: data.discountPrice,
                discountPercentage:
                  data.discountPercentage &&
                  parseFloat(data.discountPercentage),
                description: data.itemDescription,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                tax:
                  data.taxValue !== null || !isEmpty(data.taxValue)
                    ? data.taxValue
                    : 0,
                amount: parseFloat(data.totalAmount),

                // totalAmount: parseFloat(data.totalAmount),
              };
            }
          })
        : [],
    subtotalamount:
      itemSelectedRows && itemSelectedRows.length > 0 ? totals.totalAmount : 0,
    subtotaldiscount:
      totals.discountPrice === 0
        ? 0
        : itemSelectedRows && itemSelectedRows.length > 0
        ? totals.discountPrice
        : 0,
    subtotaltax:
      itemSelectedRows && itemSelectedRows.length > 0 ? totals.taxValue : 0,
    charges:
      totalSectionData.additionalCharges !== "" &&
      totalSectionData.chargeId == "" &&
      totalSectionData.chargesData !== ""
        ? [
            {
              chargeAmount: totalSectionData.additionalCharges,
              chargeName: totalSectionData.chargesData,
            },
          ]
        : totalSectionData.additionalCharges !== "" &&
          totalSectionData.chargesData !== "" &&
          totalSectionData.chargeId !== ""
        ? [
            {
              chargeAmount: totalSectionData.additionalCharges,
              chargeName: totalSectionData.chargesData,
              _id: totalSectionData.chargeId,
            },
          ]
        : "",
    discountPercentage: totalSectionData.discountPercent
      ? totalSectionData.discountPercent
      : 0,
    discountAmount: totalSectionData.discountAmount
      ? totalSectionData.discountAmount
      : 0,
    totalAmount: netAmount,
    authorizedsignatur: fileList && fileList.length > 0 ? fileList[0] : "",
    notes: notes,
    termsandconditions: termsConditions,
    // amountreceived:
    //   fullyPaid === true
    //     ? netAmount
    //     : amountPaid && fullyPaidValue === false
    //     ? parseFloat(amountPaid)
    //     : "null",
    // amountreceivedmode: amountPaidList.value,
    // balanceAmount:
    //   fullyPaid === true ? 0 : totalBalanceAmount > 0 ? totalBalanceAmount : 0,
    // isTcs: applyTcs === true ? applyTcs : false,
    // tcsRate: applyTcs === true ? tcsAmount : 0,
    // accountId:
    //   amountPaidList.value !== "66c9bd5ab3fca462ca48a87e"
    //     ? accountDetails.value
    //     : "",
    // markasfullypaid: fullyPaid === true ? true : "false",
    autoroundoff: autoRoundOff === true ? true : "false",
    isautoroundoffadd:
      autoRoundOff === false && autoRoundOffMethod.value == "add"
        ? true
        : "false",
    isautoroundoffreduce:
      autoRoundOff === false && autoRoundOffMethod.value == "reduce"
        ? true
        : "false",
    autoroundoffamount:
      autoRoundOff === false && totalSectionData.autoRoundOffValue !== ""
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : autoRoundOff === true && totalSectionData.autoRoundOffValue !== 0
        ? parseFloat(totalSectionData.autoRoundOffValue)
        : // : autoRoundOff === true && withAutoRoundoffAmount !== 0 && totalSectionData.autoRoundOffValue !== ""
          // ? withAutoRoundoffAmount
          // : autoRoundOff === true && withAutoRoundoffAmount == 0
          // ? "0"
          "0",
    displayBeforeTax:
      discount && discount.value === "Display Before Tax" ? true : "false",
    displayAfterTax:
      discount && discount.value === "Display After Tax" ? true : "false",
    updatedBy: userId,
  };

  const purchaseOrdersList = Object.keys(purchaseOrdersListData).forEach(
    (k) =>
      (purchaseOrdersListData[k] == "" ||
        purchaseOrdersListData[k] == undefined) &&
      delete purchaseOrdersListData[k]
  );
  const purchaseUpdateOrdersList = Object.keys(
    purchaseUpdateOrdersListData
  ).forEach(
    (k) =>
      (purchaseUpdateOrdersListData[k] == "" ||
        purchaseUpdateOrdersListData[k] == undefined) &&
      delete purchaseUpdateOrdersListData[k]
  );

  console.log(
    purchaseUpdateOrdersList,
    purchaseOrdersList,
    "purchaseUpdateOrdersList"
  );
  const purchaseMandatory =
    itemSelectedRows && itemSelectedRows.length > 0
      ? itemSelectedRows.filter(
          (data) =>
            data.purchasePrice == null ||
            data.purchasePrice == "" ||
            data.purchasePrice == "0.00" ||
            data.purchasePrice == undefined
        )
      : [];

  const qtyMandatory =
    itemSelectedRows && itemSelectedRows.length > 0
      ? itemSelectedRows.filter(
          (data) => data.quantityCount == 0 || data.quantityCount == ""
        )
      : [];

  //Create purchase orders
  const createPurchaseOrdersApi = () => {
    if (
      simpleValidator.current.allValid() &&
      partyModalData.billingAddress &&
      purchaseMandatory.length == 0 &&
      qtyMandatory.length == 0 &&
      itemSelectedRows.length > 0 &&
      itemSelectedRows[0].itemId
    ) {
      setIsButtonDisabled(true);
      setTimeout(() => {
        setIsButtonDisabled(false);
      }, 7000);
      purchaseOrdersListData.isautoroundoffadd =
        autoRoundOff === false &&
        purchaseOrdersListData.isautoroundoffadd !== "false"
          ? true
          : false;
      purchaseOrdersListData.isIGST =
        purchaseOrdersListData.isIGST !== "false" ? true : false;
      purchaseOrdersListData.isautoroundoffreduce =
        autoRoundOff === false &&
        purchaseOrdersListData.isautoroundoffreduce !== "false"
          ? true
          : false;
      // if (purchaseOrdersListData.accountId === "") {
      //   delete purchaseOrdersListData.accountId;
      // }
      purchaseOrdersListData.subtotaldiscount =
        purchaseOrdersListData.subtotaldiscount
          ? 0
          : purchaseOrdersListData.subtotaldiscount;
      // purchaseOrdersListData.balanceAmount =
      //   purchaseOrdersListData.balanceAmount === 0
      //     ? 0
      //     : purchaseOrdersListData.balanceAmount;
      // purchaseOrdersListData.amountreceived =
      //   purchaseOrdersListData.amountreceived !== "null"
      //     ? purchaseOrdersListData.amountreceived
      //     : 0;
      purchaseOrdersListData.autoroundoffamount =
        purchaseOrdersListData.autoroundoffamount === "0"
          ? 0
          : purchaseOrdersListData.autoroundoffamount;
      // purchaseOrdersListData.markasfullypaid =
      //   purchaseOrdersListData.markasfullypaid !== "false" ? true : false;
      purchaseOrdersListData.autoroundoff =
        purchaseOrdersListData.autoroundoff !== "false" ? true : false;
      api
        .post("/org/createpurchaseorder", purchaseOrdersListData)
        .then((res) => {
          toast.success("Purchase orders created successfully ");
          dispatch(loadPurchaseOrders(purchaseList));
          setTimeout(() => {
            history.push("/purchase-orders");
          }, 2500);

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
          toast.error(
            errorMsg || "There is a an issue while adding the purchase"
          );
          Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
      if (
        !isEmpty(partyModalData.billingAddress) &&
        purchaseMandatory.length == 0 &&
        qtyMandatory.length == 0
      ) {
        console.log("no error");
      } else {
        setIsButtonDisabled(true);
        setTimeout(() => {
          setIsButtonDisabled(false);
        }, 3000);
        toast.error(
          `${
            isEmpty(partyModalData.billingAddress) &&
            purchaseMandatory.length == 0 &&
            qtyMandatory.length == 0 &&
            itemSelectedRows.length > 0 &&
            itemSelectedRows[0].itemId !== ""
              ? "Billing from field is required"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId === ""
              ? "Items need to selected for purchase invoice"
              : isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId === ""
              ? "Billing from, Items need to selected for purchase invoice"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId !== "" &&
                purchaseMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Purchase Price, Qty field is required"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                purchaseMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Qty field is required"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                purchaseMandatory.length > 0 &&
                qtyMandatory.length == 0
              ? "Purchase Price field is required"
              : isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                purchaseMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Billing from, Qty field is required"
              : isEmpty(partyModalData.billingAddress) &&
                purchaseMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Billing, Purchase price, Qty field is required"
              : ""
          }`
        );
      }
    }
  };

  const clearFields = () => {
    setPartyModalData({
      ...partyModalData,
      _id: "",
      vendorName: "",
      totalAddress: "",
      billingAddress: "",
      cityName: "",
      state: "",
      vendorId: "",
    });
    // setPiId("");
    // setVendorName("");
    setPincode("");
    setStateData([]);
    setPoNo("");
    setOrgInvoiceNo("");
    setPaymentTerms(paymentTermsOnly + 1);
    setPartyModal(false);
    setFileList([]);
    // setAmountPaid("");
    // setAmountPaidList({
    //   label: "Cash",
    //   value: "66c9bd5ab3fca462ca48a87e",
    // });
    // setAccountDetails([]);
    setUpdatePreviewImage("");
    setPreviewImage("");
    setPreviewOpen(false);
    setDiscountOpen(false);
    setPoDate(poDateValue);
    setValidDate(validDateValue);
    dispatch(loadPurchaseRecordsMetaData());
    setItemSelectedRows([]);
    setNotesOpen(false);
    setNotes("");
    setTermsOpen(false);
    setAutoRoundOff(false);
    setAutoRoundOffMethod({
      label: "+ Add",
      value: "add",
    });
    // setFullyPaid(false);
    setAdditionalChargesOpen(false);
    // setAutoRoundOff(false);
    setTermsConditions("");

    //total section data
    setTotalSectionData({
      ...totalSectionData,
      totalAmount: "",
      autoRoundOffValue: "",
      discountAmount: "",
      discountPercent: "",
      chargesData: "",
      // netAmount: updatedData.NetAmount,
      additionalCharges: "",
      chargeId: "",
    });
    setAutoRoundOffMethod([]);
    // setAdditionalOptions("");
  };

  const [isNewButtonDisabled, setIsNewButtonDisabled] = useState(false);
  //Create Purchase Order
  const createPurchaseNewInvoiceApi = () => {
    if (
      simpleValidator.current.allValid() &&
      partyModalData.billingAddress &&
      purchaseMandatory.length == 0 &&
      qtyMandatory.length == 0
    ) {
      setIsNewButtonDisabled(true);
      setTimeout(() => {
        setIsNewButtonDisabled(false);
      }, 7000);
      purchaseOrdersListData.isautoroundoffadd =
        autoRoundOff === false &&
        purchaseOrdersListData.isautoroundoffadd !== "false"
          ? true
          : false;
      purchaseOrdersListData.isIGST =
        purchaseOrdersListData.isIGST !== "false" ? true : false;
      purchaseOrdersListData.isautoroundoffreduce =
        autoRoundOff === false &&
        purchaseOrdersListData.isautoroundoffreduce !== "false"
          ? true
          : false;
      // if (purchaseOrdersListData.accountId === "") {
      //   delete purchaseOrdersListData.accountId;
      // }
      purchaseOrdersListData.subtotaldiscount =
        purchaseOrdersListData.subtotaldiscount
          ? 0
          : purchaseOrdersListData.subtotaldiscount;
      // purchaseOrdersListData.balanceAmount =
      //   purchaseOrdersListData.balanceAmount === 0
      //     ? 0
      //     : purchaseOrdersListData.balanceAmount;
      // purchaseOrdersListData.amountreceived =
      //   purchaseOrdersListData.amountreceived !== "null"
      //     ? purchaseOrdersListData.amountreceived
      //     : 0;
      // purchaseOrdersListData.markasfullypaid =
      //   purchaseOrdersListData.markasfullypaid !== "false" ? true : false;
      purchaseOrdersListData.autoroundoff =
        purchaseOrdersListData.autoroundoff !== "false" ? true : false;
      purchaseOrdersListData.autoroundoffamount =
        purchaseOrdersListData.autoroundoffamount === "0"
          ? 0
          : purchaseOrdersListData.autoroundoffamount;
      api
        .post("/org/createpurchaseorder", purchaseOrdersListData)
        .then((res) => {
          toast.success("Purchase orders created successfully ");
          dispatch(loadPurchaseOrders(purchaseList));
          dispatch(loadPrefixSettingsList(purchasePrefixList));
          setTimeout(() => {
            clearFields();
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
          toast.error(
            errorMsg || "There is a an issue while adding the purchase"
          );
          Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
      if (!isEmpty(partyModalData.billingAddress)) {
        console.log("no error");
      } else {
        setIsButtonDisabled(true);
        setTimeout(() => {
          setIsButtonDisabled(false);
        }, 3000);
        toast.error(
          `${
            isEmpty(partyModalData.billingAddress) &&
            purchaseMandatory.length == 0 &&
            qtyMandatory.length == 0 &&
            itemSelectedRows.length > 0 &&
            itemSelectedRows[0].itemId !== ""
              ? "Billing from field is required"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId === ""
              ? "Items need to selected for purchase invoice"
              : isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId === ""
              ? "Billing from, Items need to selected for purchase invoice"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId !== "" &&
                purchaseMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Purchase Price, Qty field is required"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                purchaseMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Qty field is required"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                purchaseMandatory.length > 0 &&
                qtyMandatory.length == 0
              ? "Purchase Price field is required"
              : isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                purchaseMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Billing from, Qty field is required"
              : isEmpty(partyModalData.billingAddress) &&
                purchaseMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Billing, Purchase price, Qty field is required"
              : ""
          }`
        );
      }
    }
  };

  //update purchase orders
  const updatePurchaseOrdersApi = () => {
    if (
      simpleValidator.current.allValid() &&
      partyModalData.billingAddress &&
      purchaseMandatory.length == 0 &&
      qtyMandatory.length == 0 &&
      itemSelectedRows.length > 0 &&
      itemSelectedRows[0].itemId
    ) {
      setIsButtonDisabled(true);
      setTimeout(() => {
        setIsButtonDisabled(false);
      }, 7000);
      purchaseUpdateOrdersListData.isautoroundoffadd =
        autoRoundOff === false &&
        purchaseUpdateOrdersListData.isautoroundoffadd !== "false"
          ? true
          : false;
      purchaseUpdateOrdersListData.isIGST =
        purchaseUpdateOrdersListData.isIGST !== "false" ? true : false;
      purchaseUpdateOrdersListData.isautoroundoffreduce =
        autoRoundOff === false &&
        purchaseUpdateOrdersListData.isautoroundoffreduce !== "false"
          ? true
          : false;
      // if (purchaseUpdateOrdersListData.accountId === "") {
      //   delete purchaseUpdateOrdersListData.accountId;
      // }
      purchaseUpdateOrdersListData.subtotaldiscount =
        purchaseUpdateOrdersListData.subtotaldiscount
          ? 0
          : purchaseUpdateOrdersListData.subtotaldiscount;
      // purchaseUpdateOrdersListData.balanceAmount =
      //   purchaseUpdateOrdersListData.markasfullypaid !== "false"
      //     ? 0
      //     : purchaseUpdateOrdersListData.balanceAmount;
      // purchaseUpdateOrdersListData.amountreceived =
      //   purchaseUpdateOrdersListData.amountreceived !== "null"
      //     ? purchaseUpdateOrdersListData.amountreceived
      //     : 0;
      // purchaseUpdateOrdersListData.markasfullypaid =
      //   purchaseUpdateOrdersListData.markasfullypaid !== "false" ? true : false;
      purchaseUpdateOrdersListData.autoroundoff =
        purchaseUpdateOrdersListData.autoroundoff !== "false" ? true : false;
      purchaseUpdateOrdersListData.autoroundoffamount =
        purchaseUpdateOrdersListData.autoroundoffamount === "0"
          ? 0
          : purchaseUpdateOrdersListData.autoroundoffamount;
      purchaseUpdateOrdersListData.displayAfterTax =
        purchaseUpdateOrdersListData.displayAfterTax !== "false" ? true : false;
      purchaseUpdateOrdersListData.displayBeforeTax =
        purchaseUpdateOrdersListData.displayBeforeTax !== "false"
          ? true
          : false;
      api
        .put("/org/updatepurchaseorder", purchaseUpdateOrdersListData)
        .then((res) => {
          toast.success("Purchase Order updated successfully");
          dispatch(loadPurchaseOrders(purchaseList));
          setTimeout(() => {
            history.push("/purchase-orders");
          }, 1500);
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
          toast.error(
            errorMsg || "There is a an issue while adding the purchase"
          );
          Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
      if (
        !isEmpty(partyModalData.billingAddress) &&
        purchaseMandatory.length == 0 &&
        qtyMandatory.length == 0
      ) {
        console.log("no error");
      } else {
        setIsButtonDisabled(true);
        setTimeout(() => {
          setIsButtonDisabled(false);
        }, 3000);
        toast.error(
          `${
            isEmpty(partyModalData.billingAddress) &&
            purchaseMandatory.length == 0 &&
            qtyMandatory.length == 0 &&
            itemSelectedRows.length > 0 &&
            itemSelectedRows[0].itemId !== ""
              ? "Billing from field is required"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId === ""
              ? "Items need to selected for purchase invoice"
              : isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId === ""
              ? "Billing from, Items need to selected for purchase invoice"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                itemSelectedRows[0].itemId !== "" &&
                purchaseMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Purchase Price, Qty field is required"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                purchaseMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Qty field is required"
              : !isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                purchaseMandatory.length > 0 &&
                qtyMandatory.length == 0
              ? "Purchase Price field is required"
              : isEmpty(partyModalData.billingAddress) &&
                itemSelectedRows.length > 0 &&
                purchaseMandatory.length == 0 &&
                qtyMandatory.length > 0
              ? "Billing from, Qty field is required"
              : isEmpty(partyModalData.billingAddress) &&
                purchaseMandatory.length > 0 &&
                qtyMandatory.length > 0
              ? "Billing, Purchase price, Qty field is required"
              : ""
          }`
        );
      }
    }
  };

  useBeforeUnload({
    when: !isEmpty(totalSectionData),
    message: "Are you sure you want to leave?",
  });

  console.log(purchaseData, "purchaseData");
  //updated data
  useEffect(() => {
    if (updatedData) {
      const vendorAddressData =
        updatedData.vendorAddress && updatedData.vendorAddress.length > 0
          ? updatedData.vendorAddress[0]
          : "";
      const totalAddress =
        vendorAddressData.city &&
        vendorAddressData.stateName &&
        vendorAddressData.pincode
          ? vendorAddressData.address1 +
            ", " +
            vendorAddressData.city +
            ", " +
            vendorAddressData.stateName +
            ", " +
            vendorAddressData.pincode
          : vendorAddressData.address1 + ", " + vendorAddressData.city;
      setPartyModalData({
        ...partyModalData,
        _id: updatedData ? updatedData._id : "",
        vendorName: updatedData ? updatedData.vendorName : "",
        totalAddress: updatedData ? totalAddress : "",
        billingAddress: vendorAddressData ? vendorAddressData.address1 : "",
        cityName: vendorAddressData ? vendorAddressData.city : "",
        state: vendorAddressData ? vendorAddressData.stateName : "",
        vendorId: updatedData ? updatedData.vendorId : "",
      });
      setPincode(vendorAddressData.pincode);
      setStateData(vendorAddressData.stateName);
      const updatedPoDate = updatedData
        ? moment(updatedData.poDate).format("YYYY-MM-DD")
        : "";
      const updatedValidDate =
        updatedData && updatedData.povalidDate
          ? moment(updatedData.povalidDate).format("YYYY-MM-DD")
          : "";
      const updatedPaymentTerms =
        updatedData && updatedData.paymentTerms !== undefined
          ? parseInt(updatedData.paymentTerms)
          : 0;
      const orginvoiceNo = updatedData ? updatedData.orginvoiceNo : "";

      setPoNo(updatedData.poNo);
      setPoDate(updatedPoDate);
      setValidDate(updatedValidDate);
      setOrgInvoiceNo(orginvoiceNo);
      setPaymentTerms(updatedPaymentTerms);
      if (updatedPaymentTerms >= 0) {
        const date = moment()
          .add(updatedPaymentTerms, "days")
          .format("YYYY-MM-DD");
        setValidDate(date);
      } else {
        setValidDate(validDateValue);
      }
      dispatch(loadPurchaseRecordsMetaData());
      setFileList(
        updatedData.authorizedsignatur ? [updatedData.authorizedsignatur] : []
      );
      setUpdatePreviewImage(
        updatedData.authorizedsignatur ? updatedData.authorizedsignatur : ""
      );
      const updatedItemValues =
        updatedData && updatedData.items.length > 0
          ? updatedData.items.map((data) => {
              const quantityCount =
                data.subtotal && data.priceofitem
                  ? parseInt(data.subtotal - data.priceofitem)
                  : 0;

              return {
                discountPrice: data.discount ? data.discount : 0,
                discountPercentage: data.discountPercentage
                  ? data.discountPercentage
                  : 0,
                _id: data.itemId,
                itemId: data.itemId,
                hsnCode: data.hsn ? data.hsn : "",
                quantityCount: data.qty,
                noofStock: data.qty ? data.qty : quantityCount <= 18 ? 1 : 0,
                itemName: data.itemName,
                salesPrice:
                  data.priceofitem && parseFloat(data.priceofitem).toFixed(2),
                purchasePrice:
                  data.priceofitem && parseFloat(data.priceofitem).toFixed(2),
                // subtotal: data.subtotal,
                taxValue: data.tax && parseFloat(data.tax),
                itemDescription: data.description,
                taxPercentageId: data.taxPercentageId,
                taxPercentageName: data.taxPercentageName,
                taxPercentageValue:
                  data.taxPercentageName !== undefined
                    ? data.taxPercentageName
                    : 0,
                batchDetails:
                  data.batchId !== undefined
                    ? [data.batchId].map((data) => {
                        return {
                          _id: data,
                        };
                      })
                    : [],
                taxPercentageNameValue:
                  data.taxPercentageName !== undefined
                    ? data.taxPercentageName
                    : 0,
                serialDetails: data.serialDetails,
                totalAmount: data.amount && parseFloat(data.amount).toFixed(2),
                itemUpdateId: data._id,
              };
            })
          : [];
      setItemSelectedRows(updatedItemValues);
      if (updatedData.notes) {
        setNotesOpen(true);
      }
      setNotes(updatedData.notes);
      if (updatedData.termsandconditions) {
        setTermsOpen(true);
      }
      if (updatedData.autoamountroundoff) {
        setAdditionalChargesOpen(true);
      }

      setTermsConditions(updatedData.termsandconditions);
      const chargesValue =
        updatedData && updatedData.charges.length > 0
          ? updatedData.charges[0]
          : "";
      // const chargeNameValue =
      //   updatedData && chargesValue ? chargesValue.chargeName : "";
      // const chargeName =
      //   chargeNameValue && !isEmpty(chargeNameValue)
      //     ? chargeNameValue
      //     : "";
      // const discountPercentageValue = updatedData.discountAmount
      //   ? parseFloat(
      //       (100 * updatedData.discountAmount) / updatedData.subtotalamount
      //     ).toFixed(2)
      //   : 0;
      //total section data
      setTotalSectionData({
        ...totalSectionData,
        totalAmount: updatedData.NetAmount,
        autoRoundOffValue:
          updatedData.autoroundoffamount &&
          updatedData.autoroundoffamount !== undefined
            ? updatedData.autoroundoffamount
            : "",
        chargesData:
          chargesValue && !isUndefined(chargesValue.chargeName)
            ? chargesValue.chargeName
            : "",
        discountAmount: updatedData.discountAmount
          ? updatedData.discountAmount
          : 0,
        // discountPercent: data.discountPercentage,
        discountPercent: updatedData.discountPercentage
          ? updatedData.discountPercentage
          : 0,
        // netAmount: updatedData.NetAmount,
        additionalCharges:
          chargesValue && !isUndefined(chargesValue.chargeAmount)
            ? chargesValue.chargeAmount
            : 0,
        chargeId:
          chargesValue && !isUndefined(chargesValue._id)
            ? chargesValue._id
            : "",
      });

      if (updatedData.discountAmount !== "") {
        setDiscountOpen(true);
      }
      if (updatedData && updatedData.charges.length > 0) {
        setAdditionalChargesOpen(true);
      }
      setAutoRoundOffMethod(
        updatedData.isautoroundoffadd == true
          ? { label: "+ Add", value: "add" }
          : updatedData.isautoroundoffreduce &&
            updatedData.isautoroundoffreduce == true
          ? { label: "- Reduce", value: "reduce" }
          : { label: "+ Add", value: "add" }
      );
      setDiscount(
        updatedData.displayBeforeTax === true
          ? { label: "Display Before Tax", value: "Display Before Tax" }
          : { label: "Display After Tax", value: "Display After Tax" }
      );
      setAutoRoundOff(updatedData.autoroundoff);
      setAdditionalOptions("No Tax Applicable");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedData]);

  const [isPrefixButtonDisabled, setIsPrefixButtonDisabled] = useState(false);

  //Prefix settings list
  const createPrefixSettings = () => {
    if (purchaseSettings.prefix && purchaseSettings.seqNo) {
      setIsPrefixButtonDisabled(true);
      setTimeout(() => {
        setIsPrefixButtonDisabled(false);
      }, 6000);
      const prefixList = {
        organizationId: organizationId,
        prefix: purchaseSettings.prefix,
        sequenceNo: purchaseSettings.seqNo,
        isType: "isPurchaseOrder",
        isEnable: invoiceShow === true ? true : false,
        createdBy: userId,
      };
      api
        .post("/org/addnewsequenceno", prefixList)
        .then((res) => {
          dispatch(loadPrefixSettingsList(purchasePrefixList));
          toast.success("Prefix updated successfully");
          setSettingsFieldModal(false);
          setPrefixValidations(false);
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
    } else {
      setSettingsFieldModal(true);
      setPrefixValidations(true);
    }
  };

  //prefix setting value listed
  useEffect(() => {
    if (prefix_settings_list && prefix_settings_list.isEnable === true) {
      setPurchaseSettings({
        ...purchaseSettings,
        prefix: prefix_settings_list.lastprefixName,
        seqNo: prefix_settings_list.lastsequenceNo,
      });
      // const prefixInvoiceNo =
      //   prefix_settings_list.lastprefixName +
      //   "" +
      //   prefix_settings_list.lastsequenceNo;
      setPoNo(
        (!isEmpty(updatedData) || updatedData !== undefined) && updatedData.poNo
          ? updatedData.poNo
          : prefix_settings_list.lastsequenceNo
      );
      setPrefixValue(prefix_settings_list.lastprefixName);
      setInvoiceShow(true);
    } else {
      setPurchaseSettings({
        ...purchaseSettings,
        prefix: "",
        seqNo: "",
      });
      // const prefixInvoiceNo =
      //   prefix_settings_list.lastprefixName +
      //   "" +
      //   prefix_settings_list.lastsequenceNo;
      setPoNo(
        updatedData !== undefined && updatedData.poNo ? updatedData.poNo : ""
      );
      setPrefixValue("");
      setInvoiceShow(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefix_settings_list]);

  const piResponsive =
    prefix_settings_list && prefix_settings_list.isEnable === false
      ? 12
      : prefix_settings_list && prefix_settings_list.isEnable === true
      ? 8
      : 8;
  const piDateResponsive =
    prefix_settings_list && prefix_settings_list.isEnable === true ? 11 : 10;
  const paymentTermsResponsive =
    prefix_settings_list && prefix_settings_list.isEnable === false
      ? 12
      : prefix_settings_list && prefix_settings_list.isEnable === true
      ? 8
      : 8;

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

  //bill from responsive
  const purchaseInvoiceDetailsSection =
    !isEmpty(partyModalData._id) && !isEmpty(partyModalData.vendorName) ? 9 : 9;
  const purchaseBillSection =
    !isEmpty(partyModalData._id) && !isEmpty(partyModalData.vendorName)
      ? 15
      : 15;

  const piDatePickerClassName =
    windowDimensions.width >= 990 &&
    windowDimensions.width < 1100 &&
    !isEmpty(partyModalData._id) &&
    !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[105%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1100 &&
        windowDimensions.width < 1200 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[105%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1200 &&
        windowDimensions.width < 1300 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[100%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1200 &&
        windowDimensions.width < 1300 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[100%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1300 &&
        windowDimensions.width < 1400 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[102%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1300 &&
        windowDimensions.width < 1400 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[100%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1400 &&
        windowDimensions.width < 1500 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[105%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1400 &&
        windowDimensions.width < 1500 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[111%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1500 &&
        windowDimensions.width < 1600 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[112%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1500 &&
        windowDimensions.width < 1600 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[118%] mt-[-10px] pl-2"
      : windowDimensions.width > 1600 &&
        windowDimensions.width < 1700 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[120%] mt-[-10px] pl-2"
      : windowDimensions.width > 1600 &&
        windowDimensions.width < 1700 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[133%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1700 &&
        windowDimensions.width < 1800 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[125%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1700 &&
        windowDimensions.width < 1800 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[140%] mt-[-10px] pl-2"
      : windowDimensions.width >= 1800 &&
        windowDimensions.width < 1900 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[135%] mt-[-8px] pl-2"
      : windowDimensions.width >= 1800 &&
        windowDimensions.width < 1900 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[150%] mt-[-8px] pl-2"
      : windowDimensions.width >= 1900 &&
        windowDimensions.width < 2000 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[142%] mt-[-8px] pl-2"
      : windowDimensions.width >= 1900 &&
        windowDimensions.width < 2000 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[162%] mt-[-8px] pl-2"
      : windowDimensions.width >= 2000 &&
        windowDimensions.width < 2100 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[154%] mt-[-8px] pl-2"
      : windowDimensions.width >= 2000 &&
        windowDimensions.width < 2100 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[170%] mt-[-8px] pl-2"
      : windowDimensions.width >= 2100 &&
        windowDimensions.width < 2240 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[165%] mt-[-8px] pl-2"
      : windowDimensions.width >= 2240 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[185%] mt-[-8px] pl-2"
      : windowDimensions.width >= 2100 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "rounded-md border border-1 h-[30px] w-[175%] mt-[-8px] pl-2"
      : media == "sm"
      ? "rounded-md border border-1 h-[30px] w-[180%] mt-1 mb-2 pl-2"
      : media == "xs"
      ? "rounded-md border border-1 h-[30px] w-[125%] mt-1 mb-2 pl-2"
      : prefix_settings_list &&
        prefix_settings_list.isEnable === true &&
        (media == "md" || media == "lg" || media == "xxl" || media == "xl")
      ? "rounded-md border border-1 h-[30px] w-[100%] pl-2"
      : prefix_settings_list &&
        prefix_settings_list.isEnable === false &&
        (media == "md" || media == "lg" || media == "xxl" || media == "xl")
      ? "rounded-md border border-1 h-[30px] w-[125%] pl-2"
      : "rounded-md border border-1 h-[30px] pl-2";

  const piIconClassName =
    windowDimensions.width >= 990 &&
    windowDimensions.width < 1100 &&
    !isEmpty(partyModalData._id) &&
    !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-10px] text-[#9e9e9e]"
      : windowDimensions.width >= 1100 &&
        windowDimensions.width < 1200 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-10px] text-[#9e9e9e]"
      : windowDimensions.width >= 1200 &&
        windowDimensions.width < 1300 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[5px] text-[#9e9e9e]"
      : windowDimensions.width >= 1200 &&
        windowDimensions.width < 1300 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[0px] text-[#9e9e9e]"
      : windowDimensions.width >= 1300 &&
        windowDimensions.width < 1400 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-10px] text-[#9e9e9e]"
      : windowDimensions.width >= 1300 &&
        windowDimensions.width < 1400 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[0px] text-[#9e9e9e]"
      : windowDimensions.width >= 1400 &&
        windowDimensions.width < 1500 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-10px] text-[#9e9e9e]"
      : windowDimensions.width >= 1400 &&
        windowDimensions.width < 1500 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-20px] text-[#9e9e9e]"
      : windowDimensions.width >= 1500 &&
        windowDimensions.width < 1600 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-12px] text-[#9e9e9e]"
      : windowDimensions.width >= 1500 &&
        windowDimensions.width < 1600 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-32px] text-[#9e9e9e]"
      : windowDimensions.width > 1600 &&
        windowDimensions.width < 1800 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-30px] text-[#9e9e9e]"
      : windowDimensions.width > 1600 &&
        windowDimensions.width < 1800 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-60px] text-[#9e9e9e]"
      : windowDimensions.width >= 1800 &&
        windowDimensions.width < 1900 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-50px] text-[#9e9e9e]"
      : windowDimensions.width >= 1800 &&
        windowDimensions.width < 1900 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-90px] text-[#9e9e9e]"
      : windowDimensions.width >= 1900 &&
        windowDimensions.width < 2000 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-60px] text-[#9e9e9e]"
      : windowDimensions.width >= 1900 &&
        windowDimensions.width < 2000 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-95px] text-[#9e9e9e]"
      : windowDimensions.width >= 2000 &&
        windowDimensions.width < 2100 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-80px] text-[#9e9e9e]"
      : windowDimensions.width >= 2000 &&
        windowDimensions.width < 2100 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-121px] text-[#9e9e9e]"
      : windowDimensions.width >= 2100 &&
        windowDimensions.width < 2240 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-100px] text-[#9e9e9e]"
      : windowDimensions.width >= 2240 &&
        !isEmpty(partyModalData._id) &&
        !isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-120px] text-[#9e9e9e]"
      : windowDimensions.width >= 2100 &&
        isEmpty(partyModalData._id) &&
        isEmpty(partyModalData.vendorName)
      ? "top-[-6px] text-[16px] right-[-133px] text-[#9e9e9e]"
      : media == "sm"
      ? "top-[5px] text-[16px] right-[-133px] text-[#9e9e9e]"
      : media == "xs"
      ? "top-[5px] text-[16px] right-[-30px] text-[#9e9e9e]"
      : prefix_settings_list &&
        prefix_settings_list.isEnable === true &&
        media == "md"
      ? "top-[0px] text-[16px] right-[0px] text-[#9e9e9e]"
      : prefix_settings_list &&
        prefix_settings_list.isEnable === false &&
        (media == "md" || media == "lg" || media == "xxl" || media == "xl")
      ? "top-[0px] text-[16px] right-[-40px] text-[#9e9e9e]"
      : "top-[0px] text-[16px] right-[-30px] text-[#9e9e9e]";

  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>
            {" "}
            {purchaseOrderView === "Closed"
              ? "View Purchase Order"
              : !isEmpty(updatedData)
              ? "Update Purchase Order"
              : "Create Purchase Order"}{" "}
            | Mbook
          </title>
        </MetaTags>
      </div>

      <Row className={"border-solid rounded-sm bg-[#ffffff]"}>
        <Col span={24}>
          <div
            className={
              media == "sm" || media == "xs"
                ? "border border-b-1 border-x-0 border-t-0 font-poppins flex flex-col pl-[20px] pr-[20px] mt-4"
                : "border border-b-1 border-x-0 border-t-0 font-poppins flex justify-between pl-[20px] pr-[20px] mt-3 pb-2"
            }
          >
            <div className="flex">
              <ArrowLeftOutlined
                onClick={() => setPageRouting(true)}
                className="font-bold text-[18px]"
              />
              <h1 className="text-[18px] purchase-label ml-2 mt-1 font-semibold">
                {purchaseOrderView === "Closed"
                  ? "View Purchase Order"
                  : !isEmpty(updatedData)
                  ? "Update Purchase Order"
                  : "Create Purchase Order"}
              </h1>
            </div>
            {purchaseOrderView === "Closed" ? (
              ""
            ) : (
              <div className="flex">
                <Tooltip
                  title="Introducing custom fields -> Now you can add custom party fields like Drug licence number, ID, etc.,"
                  placement="bottom"
                  rootClassName="text-[10px]"
                >
                  <div
                    onClick={() => setSettingsFieldModal(true)}
                    className="text-[13px] border purchase-label rounded-sm mr-3 pt-1.5 pb-1.5 pr-6 pl-6 cursor-pointer"
                  >
                    <SettingOutlined /> Settings
                  </div>
                </Tooltip>
                {updatedData && updatedData._id ? (
                  ""
                ) : (
                  <div
                    className={
                      media == "sm" || media == "xs"
                        ? "flex justify-center border rounded-sm hover:bg-[#efefef] ml-3 p-1 mb-2 cursor-pointer"
                        : "flex justify-center border rounded-sm hover:bg-[#efefef] ml-3 pl-8 pr-8 p-1 cursor-pointer"
                    }
                    style={{
                      fontFamily: "Poppins",
                      pointerEvents: isNewButtonDisabled ? "none" : "auto",
                      opacity: isNewButtonDisabled ? 2 : "",
                    }}
                    onClick={() => createPurchaseNewInvoiceApi()}
                  >
                    <SaveOutlined className="text-[14px] mr-1 mt-[1px]" />{" "}
                    <p className="mt-[2px] text-[13px]">Save & New</p>
                  </div>
                )}
                <div
                  style={{
                    pointerEvents: isButtonDisabled ? "none" : "auto",
                    opacity: isButtonDisabled ? 2 : "",
                  }}
                  onClick={() => {
                    if (!isEmpty(updatedData)) {
                      updatePurchaseOrdersApi();
                    } else {
                      createPurchaseOrdersApi();
                    }
                  }}
                  className="flex border purchase-label text-[13px] bg-[#1a276dd4] hover:bg-[#7163c1] text-[#ffffff] rounded-sm ml-3 pl-8 pr-8 p-1.5 cursor-pointer"
                >
                  <SaveFilled className="text-[14px] mr-1" />{" "}
                  {!isEmpty(updatedData) ? "Update" : "Save"}
                </div>
              </div>
            )}
          </div>
        </Col>
        <div
          // className="add-purchase-main pr-4 pl-5 pt-4"
          className={
            windowDimensions.height >= 500 && windowDimensions.height <= 600
              ? "add-purchase-invoices-tab-device-main"
              : windowDimensions.height >= 600 && windowDimensions.height <= 650
              ? "add-purchase-invoices-large-tab-device-main"
              : windowDimensions.height >= 700 && windowDimensions.height <= 800
              ? "add-purchase-invoices-main-large-device"
              : windowDimensions.height >= 800 && windowDimensions.height <= 900
              ? "add-purchase-invoices-main-extra-large-device"
              : windowDimensions.height >= 900 && windowDimensions.height <= 960
              ? "add-purchase-invoices-main-extra-extra-large-device"
              : windowDimensions.height >= 960 &&
                windowDimensions.height <= 1000
              ? "add-purchase-invoices-main-extra-extra-large-based-device"
              : windowDimensions.height >= 1000
              ? "add-purchase-invoices-main-infinite-extra-large-device"
              : "add-purchase-invoices-main"
          }
        >
          <Col
            span={24}
            className={
              purchaseOrderView !== undefined && purchaseOrderView === "Closed"
                ? "rounded-sm border border-b-1 border-l-1 border-t-0 border-r-1 pointer-events-none opacity-1"
                : "rounded-sm border border-b-1 border-l-1 border-t-0 border-r-1"
            }
          >
            {/* File form section */}
            <Row className="border border-x-0 border-y-0">
              <Col
                md={purchaseBillSection}
                lg={purchaseBillSection}
                xl={purchaseBillSection}
                xxl={purchaseBillSection}
                sm={24}
                xs={24}
                className={
                  media == "sm" || media == "xs"
                    ? "flex border border-b-1 border-t-0 border-x-0"
                    : "flex border border-r-1 border-l-0 border-b-0 border-t-0"
                }
              >
                <Row className="w-[100%]">
                  <Col
                    span={
                      !isEmpty(partyModalData._id) &&
                      !isEmpty(partyModalData.vendorName)
                        ? 12
                        : 24
                    }
                  >
                    <div className="w-[100%] flex justify-between border p-1.5 border-l-0 border-t-0 border-r-0 border-b-1">
                      <h1 className="ml-3 purchase-label flex text-[14px] font-medium">
                        Bill From <p className="text-[red] ml-1">*</p>
                      </h1>
                      {!isEmpty(partyModalData._id) &&
                      !isEmpty(partyModalData.vendorName) ? (
                        <div
                          className={
                            purchaseOrderView !== undefined &&
                            purchaseOrderView === "Closed"
                              ? "hidden"
                              : ""
                          }
                        >
                          <div
                            onClick={() => {
                              setPartyModal(true);
                              setPartyMode("Add");
                              dispatch(loadVendor(purchaseList));
                            }}
                            className="text-center font-label text-[11px] cursor-pointer border border-1 rounded-md border-gray-400 pl-2 pr-2"
                          >
                            Change Vendor
                          </div>
                        </div>
                      ) : (
                        ""
                      )}
                    </div>
                    <Row className="p-6">
                      {partyModal === true ? (
                        <Col
                          span={
                            !isEmpty(partyModalData._id) &&
                            !isEmpty(partyModalData.vendorName)
                              ? 20
                              : 16
                          }
                          className="purchase-party-card"
                        >
                          <Row className="flex flex-col mb-1">
                            <Col
                              span={24}
                              className="flex justify-end pt-2 pr-2"
                            >
                              <CloseCircleOutlined
                                onClick={() => setPartyModal(false)}
                              />
                            </Col>
                            <Col span={24} className="pr-3 pl-3 pt-2 pb-2">
                              <AutoComplete className="mt-2 border border-none rounded-sm mb-2 w-[100%] mr-2">
                                <Input.Search
                                  size="large"
                                  placeholder="Search party by name or phone number"
                                  value={search}
                                  onChange={(e) => handleSearch(e)}
                                  // enterButton
                                />
                              </AutoComplete>
                            </Col>
                            <Col span={24} className="">
                              <div>
                                <div className="purchase-label flex border p-2 border-b-1.5 border-x-0 border-t-0 justify-between">
                                  <h1 className="ml-2 text-[14px]">
                                    Party Name
                                  </h1>
                                  <p className="mr-2 text-[14px]">Balance</p>
                                </div>
                                <div className="purchase-label bg-[#e9ecf1] flex border p-2 border-b-1.5 border-x-0 border-t-0 justify-between">
                                  <h1 className="ml-2 font-semibold text-[14px]">
                                    Cash Sale
                                  </h1>
                                  <p className="mr-2 font-semibold text-[14px]">
                                    0.0
                                  </p>
                                </div>
                                <div
                                  className={
                                    vendorRows.length > 3
                                      ? "purchase-party-scroll"
                                      : ""
                                  }
                                >
                                  {vendorRows &&
                                  vendorRows.length > 0 &&
                                  vendorRows[0].vendorName
                                    ? vendorRows.map((data, index) => {
                                        const billingAddressData =
                                          data &&
                                          data.billingAddress &&
                                          data.billingAddress.length > 0
                                            ? data.billingAddress[0].address1
                                            : "";
                                        const billingAddressState =
                                          data &&
                                          data.billingAddress &&
                                          data.billingAddress.length > 0
                                            ? data.billingAddress[0].state
                                            : "";
                                        const billingAddressStateName =
                                          data &&
                                          data.billingAddress &&
                                          data.billingAddress.length > 0
                                            ? data.billingAddress[0].stateName
                                            : "";
                                        const billingAddressPincode =
                                          data &&
                                          data.billingAddress &&
                                          data.billingAddress.length > 0
                                            ? data.billingAddress[0].pincode
                                            : "";
                                        const billingAddressCity =
                                          data &&
                                          data.billingAddress &&
                                          data.billingAddress.length > 0
                                            ? data.billingAddress[0].city
                                            : "";

                                        const totalBillingAddress =
                                          !isEmpty(billingAddressData) &&
                                          billingAddressCity !== undefined &&
                                          billingAddressStateName !==
                                            undefined &&
                                          billingAddressPincode
                                            ? billingAddressData +
                                              ", " +
                                              billingAddressCity +
                                              ", " +
                                              billingAddressStateName +
                                              ", " +
                                              billingAddressPincode
                                            : !isEmpty(billingAddressData) &&
                                              billingAddressCity &&
                                              billingAddressStateName ===
                                                undefined &&
                                              !isEmpty(billingAddressPincode)
                                            ? billingAddressData +
                                              ", " +
                                              billingAddressCity +
                                              " ," +
                                              billingAddressPincode
                                            : !isEmpty(billingAddressData) &&
                                              !isEmpty(billingAddressPincode)
                                            ? billingAddressData +
                                              ", " +
                                              billingAddressPincode
                                            : "";

                                        //shipping address
                                        const shippingAddressData =
                                          data &&
                                          data.shippingAddress &&
                                          data.shippingAddress.length > 0
                                            ? data.shippingAddress[0].address1
                                            : "";
                                        const shippingAddressState =
                                          data &&
                                          data.shippingAddress &&
                                          data.shippingAddress.length > 0
                                            ? data.shippingAddress[0].state
                                            : "";
                                        const shippingAddressStateName =
                                          data &&
                                          data.shippingAddress &&
                                          data.shippingAddress.length > 0
                                            ? data.shippingAddress[0].stateName
                                            : "";
                                        // const shippingAddressCityName =
                                        //   data &&
                                        //   data.shippingAddress &&
                                        //   data.shippingAddress.length > 0
                                        //     ? data.shippingAddress[0].city
                                        //     : "";
                                        const shippingAddressPincode =
                                          data &&
                                          data.shippingAddress &&
                                          data.shippingAddress.length > 0
                                            ? data.shippingAddress[0].pincode
                                            : "";
                                        const shippingAddressCity =
                                          data &&
                                          data.shippingAddress &&
                                          data.shippingAddress.length > 0
                                            ? data.shippingAddress[0].city
                                            : "";
                                        const totalAddress =
                                          data.shippingAddress &&
                                          data.shippingAddress.length > 0
                                            ? shippingAddressData +
                                              ", " +
                                              shippingAddressCity +
                                              ", " +
                                              shippingAddressStateName +
                                              ", " +
                                              shippingAddressPincode
                                            : !isEmpty(shippingAddressData) &&
                                              shippingAddressCity &&
                                              !isEmpty(shippingAddressPincode)
                                            ? shippingAddressData +
                                              ", " +
                                              shippingAddressCity +
                                              " ," +
                                              shippingAddressPincode
                                            : !isEmpty(shippingAddressData) &&
                                              !isEmpty(shippingAddressPincode)
                                            ? shippingAddressData +
                                              ", " +
                                              shippingAddressPincode
                                            : "";
                                        return (
                                          <div
                                            key={index}
                                            className="cursor-pointer"
                                            onClick={() => {
                                              // setCreatePartyModal(false);
                                              setPartyModal(false);
                                              setPartyModalData({
                                                vendorName: data.vendorName
                                                  ? data.vendorName
                                                  : "",
                                                mobile: data.mobileNo
                                                  ? data.mobileNo
                                                  : "",
                                                email: data.email
                                                  ? data.email
                                                  : "",
                                                billingAddress:
                                                  shippingAddressData,
                                                cityName: shippingAddressCity
                                                  ? shippingAddressCity
                                                  : "",
                                                gstIn: data.gstIn
                                                  ? data.gstIn
                                                  : "",
                                                totalAddress: totalAddress,
                                                state: shippingAddressState,
                                                _id: data._id,
                                                billingCityName:
                                                  billingAddressCity,
                                                billingAddressValue:
                                                  billingAddressData,
                                                totalBillingAddress:
                                                  totalBillingAddress,
                                                billingState:
                                                  billingAddressState,
                                              });
                                              setPincode(
                                                shippingAddressPincode
                                              );
                                              setStateData(
                                                shippingAddressStateName
                                              );
                                              setBillingPincode(
                                                billingAddressPincode
                                              );
                                              setBillingStateData(
                                                billingAddressStateName
                                              );
                                              // setPartyMode("Update");
                                            }}
                                          >
                                            {tableLoading ? (
                                              <Skeleton.Input
                                                style={{
                                                  margin: "6px 3px",
                                                  minWidth: "120%",
                                                  height: "60px",
                                                }}
                                                className="border border-b-1.5 border-x-0 border-t-0"
                                                // className="tabs-skeleton"
                                                active={true}
                                                size={"large"}
                                              ></Skeleton.Input>
                                            ) : (
                                              <div className="purchase-label hover:bg-[#e9ecf1] flex border p-2 border-b-1.5 border-x-0 border-t-0 justify-between">
                                                <h1 className="ml-2 text-[14px]">
                                                  {data.vendorName}
                                                </h1>
                                                <p className="mr-2 flex text-[14px]">
                                                  <p className="mr-2">
                                                    {data.openingbalanceType ===
                                                    "To Collect" ? (
                                                      <ArrowDownOutlined className="text-[green]" />
                                                    ) : (
                                                      ""
                                                    )}
                                                  </p>{" "}
                                                  {data.currentBalance &&
                                                    parseFloat(
                                                      data.currentBalance
                                                    ).toFixed(2)}
                                                </p>
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })
                                    : ""}
                                </div>
                              </div>
                            </Col>
                            <Col span={24} className="p-3">
                              <div
                                onClick={() => {
                                  setCreatePartyModal(true);
                                  dispatch(loadPurchaseRecordsMetaData());
                                  setPartyModalData({
                                    ...partyModalData,
                                    vendorId: "",
                                    vendorName: "",
                                    email: "",
                                    mobile: "",
                                    billingAddress: "",
                                    cityName: "",
                                    billingCityName: "",
                                  });
                                  setPincode("");
                                  setStateData([]);
                                  setBillingPincode("");
                                  setBillingStateData([]);
                                }}
                                className="text-center text-[#488dff] cursor-pointer border border-dashed border-1 border-blue-400 pt-2 pb-2 pl-10 pr-10"
                              >
                                <PlusOutlined /> Create Vendor
                              </div>
                            </Col>
                          </Row>
                        </Col>
                      ) : !isEmpty(partyModalData._id) &&
                        !isEmpty(partyModalData.vendorName) ? (
                        <Row className="ml-[-6px] w-[100%] mb-6">
                          <Col span={24}>
                            <div>
                              <h1 className="purchase-label text-[14px] font-semibold">
                                {!isEmpty(partyModalData.vendorName) &&
                                  partyModalData.vendorName}
                              </h1>
                              {/* <div className="flex">
                                            <p className="text-[12px] text-[gray] mr-1 font-medium">
                                              Address:
                                            </p>
                                            <p>
                                              {partyModalData &&
                                              partyModalData.totalBillingAddress &&
                                              !isEmpty(partyModalData.totalBillingAddress)
                                                ? partyModalData.totalBillingAddress
                                                : ""}
                                            </p>
                                          </div> */}
                            </div>
                          </Col>
                        </Row>
                      ) : (
                        <div className="w-[50%]">
                          <div
                            onClick={() => {
                              setPartyModal(true);
                              setPartyMode("Add");
                              dispatch(loadVendor(purchaseList));
                            }}
                            style={{
                              fontFamily: "Poppins",
                            }}
                            className="text-center text-[#488dff] cursor-pointer border border-dashed border-2 border-blue-400 p-7"
                          >
                            <PlusOutlined /> Add Vendor
                          </div>
                          {/* {simpleValidator.current.message(
                                        "billingAddress",
                                        partyModalData.billingAddress,
                                        "required"
                                      )} */}
                        </div>
                      )}
                    </Row>
                  </Col>
                  <Col
                    span={12}
                    className="border border-l-1 border-t-0 border-r-0 border-b-0"
                  >
                    {!isEmpty(partyModalData._id) &&
                    !isEmpty(partyModalData.vendorName) ? (
                      <>
                        <div className="flex justify-between border p-1.5 border-l-0 border-t-0 border-r-0 border-b-1">
                          <h1 className="ml-3 purchase-label text-[14px] font-medium">
                            Ship From
                          </h1>

                          <div
                            className={
                              purchaseOrderView !== undefined &&
                              purchaseOrderView === "Closed"
                                ? "hidden"
                                : ""
                            }
                          >
                            <div
                              onClick={() => {
                                setCreateShippingModal(true);
                                // dispatch(loadVendor(purchaseList));
                                dispatch(
                                  loadPartyVendorAddress({
                                    partyorvendorId: partyModalData._id,
                                    organizationId: organizationId,
                                  })
                                );
                                dispatch(loadPurchaseRecordsMetaData());
                              }}
                              className="text-center font-label text-[11px] cursor-pointer border border-1 rounded-md border-gray-400 pl-2 pr-2"
                            >
                              Change Shipping Address
                            </div>
                          </div>
                        </div>
                        <Row className="p-5 w-[100%] mb-6">
                          <Col span={24}>
                            <div>
                              <h1 className="purchase-label text-[14px] font-semibold">
                                {!isEmpty(partyModalData.vendorName) &&
                                  partyModalData.vendorName}
                              </h1>
                              <div className="flex">
                                <p className="text-[12px] font-label text-[gray] mr-1 font-medium">
                                  Address:
                                </p>
                                <p className="text-[12px] font-label">
                                  {partyModalData &&
                                  !isEmpty(partyModalData.totalAddress)
                                    ? partyModalData.totalAddress
                                    : ""}
                                </p>
                              </div>
                            </div>
                          </Col>
                        </Row>
                      </>
                    ) : (
                      ""
                    )}
                  </Col>
                </Row>
              </Col>
              <Col
                md={purchaseInvoiceDetailsSection}
                lg={purchaseInvoiceDetailsSection}
                xl={purchaseInvoiceDetailsSection}
                xxl={purchaseInvoiceDetailsSection}
                sm={24}
                xs={24}
              >
                <Row
                  className={
                    media == "sm" || media == "xs"
                      ? "pb-3 pl-3 pt-3"
                      : "pl-3 pt-3"
                  }
                >
                  {prefix_settings_list &&
                  prefix_settings_list.isEnable === true ? (
                    <Col
                      md={8}
                      lg={8}
                      xl={8}
                      xxl={8}
                      xs={15}
                      sm={15}
                      className="pr-3 mb-1"
                    >
                      <Typography className="input-label mb-2 text-[10px]">
                        Prefix
                      </Typography>
                      <Input
                        name="prefixValue"
                        value={prefixValue}
                        className={
                          prefix_settings_list &&
                          prefix_settings_list.isEnable === true
                            ? "rounded-md border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] h-[30px] bg-[#e9ecf1]"
                            : "rounded-md border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] h-[30px] bg-[#e9ecf1]"
                        }
                        onChange={(e) => setPrefixValue(e.target.value)}
                        placeholder="Enter prefix"
                      />
                    </Col>
                  ) : (
                    ""
                  )}

                  <Col
                    md={piResponsive}
                    lg={piResponsive}
                    xl={piResponsive}
                    xxl={piResponsive}
                    xs={15}
                    sm={15}
                    className={
                      prefix_settings_list &&
                      prefix_settings_list.isEnable === true
                        ? "pr-3 mb-1"
                        : "pr-3"
                    }
                  >
                    <Typography className="input-label text-[10px]">
                      PO No: <p className="text-[red] ml-1">*</p>
                    </Typography>
                    <Input
                      name="poNo"
                      value={poNo}
                      className={
                        prefix_settings_list &&
                        prefix_settings_list.isEnable === true
                          ? "rounded-md border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] mt-[-2px] h-[30px] bg-[#e9ecf1]"
                          : "rounded-md border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] h-[30px] bg-[#e9ecf1]"
                      }
                      onChange={(e) => setPoNo(e.target.value)}
                      placeholder="Enter PO No"
                    />
                    <p className="text-[11px] text-[red]">
                      {simpleValidator.current.message(
                        "piNo",
                        poNo,
                        "required"
                      )}
                    </p>
                  </Col>
                  {/* <Col
                    md={piResponsive}
                    lg={piResponsive}
                    xl={piResponsive}
                    xxl={piResponsive}
                    xs={15}
                    sm={15}
                    className={
                      prefix_settings_list &&
                      prefix_settings_list.isEnable === true
                        ? "pr-3 mb-1"
                        : "pr-3"
                    }
                  >
                    <Typography
                      className={
                        prefix_settings_list &&
                        prefix_settings_list.isEnable === true
                          ? "input-label mt-2 text-[10px]"
                          : "input-label text-[10px]"
                      }
                    >
                      Org Inv No: <p className="text-[red] ml-1">*</p>
                    </Typography>
                    <Input
                      name="orgInvoiceNo"
                      value={orgInvoiceNo}
                      className={
                        prefix_settings_list &&
                        prefix_settings_list.isEnable === true
                          ? "rounded-md border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] mt-[2px] h-[30px] bg-[#e9ecf1]"
                          : "rounded-md border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] h-[30px] bg-[#e9ecf1]"
                      }
                      onChange={(e) => setOrgInvoiceNo(e.target.value)}
                      placeholder="Enter org inv no"
                    />
                    <p className="text-[11px] text-[red]">
                      {simpleValidator.current.message(
                        "orgInvoiceNo",
                        orgInvoiceNo,
                        "required"
                      )}
                    </p>
                  </Col> */}
                  <Col
                    md={paymentTermsResponsive}
                    lg={paymentTermsResponsive}
                    xl={paymentTermsResponsive}
                    xxl={paymentTermsResponsive}
                    xs={15}
                    sm={15}
                    className={
                      prefix_settings_list &&
                      isEmpty(prefix_settings_list._id) &&
                      windowDimensions.width > 766 &&
                      windowDimensions.width < 800
                        ? "mb-1"
                        : // ? "mb-1 mt-2"
                        prefix_settings_list &&
                          isEmpty(prefix_settings_list._id) &&
                          windowDimensions.width >= 800 &&
                          windowDimensions.width < 1000
                        ? "mb-1"
                        : // ? "mb-1 mt-2"
                        prefix_settings_list &&
                          isEmpty(prefix_settings_list._id) &&
                          windowDimensions.width >= 1000 &&
                          windowDimensions.width < 1800
                        ? "mb-1"
                        : prefix_settings_list &&
                          isEmpty(prefix_settings_list._id) &&
                          windowDimensions.width >= 1800
                        ? "mb-1"
                        : // ? "mb-1 mt-2"
                          "pr-3 mb-1"
                      // : "pr-3 mb-1 mt-2"
                    }
                  >
                    <Typography className="input-label mb-2 text-[10px]">
                      Payment Terms
                    </Typography>
                    <Input
                      name="prefixValue"
                      value={paymentTerms}
                      className={
                        prefix_settings_list &&
                        prefix_settings_list.isEnable === true
                          ? "rounded-md border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] h-[30px] bg-[#e9ecf1]"
                          : "rounded-md border-none hover:bg-[#e9ecf1] focus:bg-[#e9ecf1] h-[30px] bg-[#e9ecf1]"
                      }
                      onChange={(e) => {
                        setPaymentTerms(e.target.value);

                        if (e.target.value >= 0) {
                          const date = moment()
                            .add(e.target.value, "days")
                            .format("YYYY-MM-DD");
                          setValidDate(date);
                        } else {
                          setValidDate(validDateValue);
                        }
                      }}
                      placeholder="Enter Payment terms"
                      addonAfter={"Days"}
                    />
                  </Col>
                  <Col
                    md={piDateResponsive}
                    lg={piDateResponsive}
                    xl={piDateResponsive}
                    xxl={piDateResponsive}
                    xs={24}
                    sm={24}
                    className={
                      windowDimensions.width >= 1700 ? "pr-3 mt-1" : "pr-3"
                    }
                  >
                    <Typography className="input-label mt-2 text-[10px]">
                      PO Date: <p className="text-[red] ml-1">*</p>
                    </Typography>
                    <DatePicker
                      selected={poDate}
                      toggleCalendarOnIconClick={true}
                      onChange={handlePoDateChange}
                      className={piDatePickerClassName}
                      icon={<BiCalendar className={piIconClassName} />}
                      showIcon
                      placeholderText="Select Date"
                    />
                    <p className="text-[11px] text-[red]">
                      {simpleValidator.current.message(
                        "poDate",
                        poDate,
                        "required"
                      )}
                    </p>
                  </Col>
                  <Col
                    md={piDateResponsive}
                    lg={piDateResponsive}
                    xl={piDateResponsive}
                    xxl={piDateResponsive}
                    xs={24}
                    sm={24}
                    className={
                      prefix_settings_list &&
                      isEmpty(prefix_settings_list._id) &&
                      windowDimensions.width > 766 &&
                      windowDimensions.width < 800
                        ? "pl-11 mb-3 mt-1"
                        : prefix_settings_list &&
                          isEmpty(prefix_settings_list._id) &&
                          windowDimensions.width >= 800 &&
                          windowDimensions.width < 1000
                        ? "pl-11 mb-3"
                        : prefix_settings_list &&
                          isEmpty(prefix_settings_list._id) &&
                          windowDimensions.width >= 1000 &&
                          windowDimensions.width < 1800
                        ? "pl-10 mb-3"
                        : prefix_settings_list &&
                          isEmpty(prefix_settings_list._id) &&
                          windowDimensions.width >= 1800 &&
                          windowDimensions.width < 1900
                        ? "pl-[3.2rem] mb-3 mt-1"
                        : prefix_settings_list &&
                          isEmpty(prefix_settings_list._id) &&
                          windowDimensions.width >= 1900 &&
                          windowDimensions.width < 2000
                        ? "pl-[3.3rem] mb-3 mt-1"
                        : prefix_settings_list &&
                          isEmpty(prefix_settings_list._id) &&
                          windowDimensions.width >= 2000 &&
                          windowDimensions.width < 2100
                        ? "pl-[3.5rem] mb-3 mt-1"
                        : prefix_settings_list &&
                          isEmpty(prefix_settings_list._id) &&
                          windowDimensions.width >= 2100
                        ? "pl-[3.5rem] mb-3 mt-1"
                        : prefix_settings_list &&
                          prefix_settings_list.isEnable === true &&
                          (media !== "sm" || media !== "xs")
                        ? "pr-3 mb-4 mt-1"
                        : prefix_settings_list &&
                          (prefix_settings_list.isEnable === true ||
                            prefix_settings_list.isEnable === false) &&
                          (media == "sm" || media == "xs")
                        ? "pr-3 mt-4 pb-3 mt-1"
                        : "pl-10 pr-3 mb-4 mt-1"
                    }
                  >
                    <Typography className="input-label mt-1 text-[10px]">
                      Valid Till <p className="text-[red] ml-1">*</p>
                    </Typography>
                    <DatePicker
                      placeholderText="Select Date"
                      selected={validDate}
                      toggleCalendarOnIconClick={true}
                      onChange={handleValidDateChange}
                      className={piDatePickerClassName}
                      icon={<BiCalendar className={piIconClassName} />}
                      showIcon
                    />
                  </Col>
                </Row>
              </Col>
            </Row>

            {/* Item table section */}
            <Row className="border border-x-0 border-y-0">
              <Col
                span={24}
                className="add-create-item-table  border border-x-0 border-y-0"
              >
                <table className="table-purchase-serial table-responsive">
                  <thead>
                    <tr>
                      <th className="w-[5%] table-head uppercase text-[12px] font-medium">
                        No
                      </th>
                      <th className="w-[44%] table-head uppercase text-[12px] font-medium">
                        Items/ Services
                      </th>
                      <th className="w-[7%] table-head uppercase text-[12px] font-medium">
                        HSN/ SAC
                      </th>
                      {purchaseData.quantity === true ? (
                        <th className="w-[8%] table-head uppercase text-[12px] font-medium">
                          Qty
                        </th>
                      ) : (
                        ""
                      )}
                      {purchaseData.price === true ? (
                        <th className="w-[10%] table-head uppercase text-[12px] font-medium">
                          Price/Item (₹)
                        </th>
                      ) : (
                        ""
                      )}

                      <th className="w-[8%] table-head uppercase text-[12px] font-medium">
                        Discount
                      </th>
                      <th className="w-[9%] table-head uppercase text-[12px] font-medium">
                        Tax
                      </th>
                      <th className="w-[9%] table-head uppercase text-[12px] font-medium">
                        Amount (₹)
                      </th>
                      <th className="w-[3%] table-head uppercase text-[12px] font-medium">
                        <div
                          className="cursor-pointer"
                          onClick={() => setColumnSettings(true)}
                        >
                          <PlusCircleFilled className="text-[30px] text-[#8b8787]" />
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {itemSelectedRows &&
                    itemSelectedRows.length > 0 &&
                    !isEmpty(itemSelectedRows[0].itemId) ? (
                      itemSelectedRows.map((data, index) => {
                        //console.log(data, "data rows");
                        const taxFinalValue =
                          data.taxValue && parseFloat(data.taxValue).toFixed(2);
                        const serialNoSelected =
                          data.serialDetails && data.serialDetails.length > 0
                            ? data.serialDetails
                                // .filter((data) => data.isChecked === true)
                                .map((data) => data.serialNo)
                                .join(", ")
                            : "";
                        return (
                          <tr
                            key={index}
                            className="table-purchase-orders-row p-2"
                          >
                            <td className="table-data font-medium text-center">
                              {index + 1}
                            </td>
                            <td className="table-data font-semibold font-medium text-start">
                              <p className="text-[14px] font-label">
                                {data.itemName}
                              </p>
                              {data.serialDetails &&
                              data.serialDetails.length > 0 ? (
                                <p className="font-label text-[11px] flex flex-col font-medium">
                                  Serial No:{" "}
                                  <p className="text-[11px] font-medium">
                                    {serialNoSelected}
                                  </p>
                                </p>
                              ) : (
                                ""
                              )}
                              <Input.TextArea
                                name="itemDescription"
                                value={data.itemDescription}
                                className="p-2 mt-[3px] bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="Enter Description (optional)"
                                onChange={(e) =>
                                  itemSelectedChange(
                                    e,
                                    "itemDescription",
                                    index
                                  )
                                }
                                style={{
                                  height: "50px",
                                }}
                              />
                            </td>
                            <td className="table-data font-medium text-start">
                              {data.hsnCode}
                            </td>
                            {purchaseData.quantity === true ? (
                              <td className="table-data font-medium text-start">
                                <div className="flex">
                                  <Input
                                    name="quantityCount"
                                    value={data.quantityCount}
                                    className="p-2 mr-1 h-[30px] purchase-orders-inputs text-end bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                    placeholder="Enter Qty (optional)"
                                    // onChange={(e) =>
                                    //   itemSelectedChange(
                                    //     e,
                                    //     "quantityCount",
                                    //     index
                                    //   )
                                    // }
                                    onChange={(e) => {
                                    const inputValue = e.target.value;
                                    const isValid = /^\d*$/.test(inputValue);

                                    if (isValid) {
                                      itemSelectedChange(
                                        e,
                                        "quantityCount",
                                        index
                                      );
                                    }
                                  }}
                                    disabled={
                                      data.serialDetails.length > 0
                                        ? true
                                        : false
                                    }
                                    style={{
                                      textAlign: "end",
                                    }}
                                    // suffix={"PCS"}
                                  />{" "}
                                  <p className="mt-1 font-normal">PCS</p>
                                </div>
                              </td>
                            ) : (
                              ""
                            )}
                            {purchaseData.price === true ? (
                              <td className="table-data font-medium text-center">
                                <Input
                                  name="purchasePrice"
                                  value={data.purchasePrice}
                                  prefix={"₹"}
                                  className="p-2 h-[35px] purchase-orders-inputs text-end bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                  placeholder="Enter price"
                                  onChange={(e) =>
                                    itemSelectedChange(
                                      e,
                                      "purchasePrice",
                                      index
                                    )
                                  }
                                  style={{
                                    textAlign: "right",
                                  }}
                                />
                              </td>
                            ) : (
                              ""
                            )}
                            <td className="table-data font-medium">
                              <Input
                                name="discountPercentage"
                                prefix={"%"}
                                value={data.discountPercentage}
                                className="p-2 purchase-orders-inputs mb-1 h-[30px] bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                onChange={(e) =>
                                  itemSelectedChange(
                                    e,
                                    "discountPercentage",
                                    index
                                  )
                                }
                                disabled={
                                  totalSectionData.discountPercent &&
                                  totalSectionData.discountPercent !== "0.00" &&
                                  discount &&
                                  discount.value === "Display Before Tax"
                                    ? true
                                    : false
                                }
                              />

                              <Input
                                name="discountPrice"
                                value={data.discountPrice}
                                className="p-2 h-[30px] purchase-orders-inputs bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="price"
                                prefix={"₹"}
                                onChange={(e) =>
                                  itemSelectedChange(e, "discountPrice", index)
                                }
                                disabled={
                                  totalSectionData.discountAmount &&
                                  totalSectionData.discountAmount !== "0.00" &&
                                  discount &&
                                  discount.value === "Display Before Tax"
                                    ? true
                                    : false
                                }
                              />
                            </td>
                            <td className="table-data font-medium">
                              <Select
                                allowClear
                                name="taxPercentageId"
                                value={data.taxPercentageId}
                                options={
                                  recordsMetaData
                                    ? recordsMetaData.gstPercentageOptions
                                    : []
                                }
                                onChange={(e) =>
                                  itemSelectedChange(
                                    e,
                                    "taxPercentageId",
                                    index
                                  )
                                }
                                className="h-[30px] w-[100%] border-none hover:bg-[#e9ecf1]"
                                placeholder="% 0"
                              />
                              <p className="text-center mt-1 text-[13px]">
                                {data.taxValue ? `(₹ ${taxFinalValue})` : "₹ 0"}
                              </p>
                            </td>
                            <td className="table-data font-medium text-center">
                              <Input
                                name="totalAmount"
                                value={data.totalAmount}
                                className="p-2 h-[30px] purchase-orders-inputs bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                                placeholder="Enter price"
                                prefix={"₹"}
                                onChange={(e) =>
                                  itemSelectedChange(e, "totalAmount", index)
                                }
                              />
                            </td>
                            <td className="table-data font-medium text-center">
                              <DeleteOutlined
                                onClick={() => removeItemsData(index)}
                                type="primary"
                                className="ml-1 border rounded-md p-2 text-[red] cursor-pointer"
                                size={"large"}
                              />
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr key={0}>
                        <td colSpan={11} className="text-center">
                          {/* No Data Found */}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </Col>
              <Col
                span={24}
                style={{
                  display:
                    purchaseOrderView !== undefined &&
                    purchaseOrderView === "Closed"
                      ? "none"
                      : "",
                }}
                className="mt-2 p-2"
              >
                <Row>
                  <Col span={18}>
                    <div
                      onClick={() => {
                        setItemModal(true);
                        setScanQrModal(false);
                        dispatch(loadCategory(purchaseList));
                        dispatch(loadItems(purchaseList));
                      }}
                      className="text-center purchase-label text-[14px] text-[#488dff] cursor-pointer border border-dashed border-1 border-blue-400 pt-3 pb-3 pl-10 pr-10"
                    >
                      <PlusOutlined /> Add Item
                    </div>
                  </Col>
                  <Col span={6} className="pl-4">
                    <div
                      onClick={() => {
                        setItemModal(true);
                        setScanQrModal(true);
                      }}
                      style={{
                        pointerEvents: "none",
                        opacity: 2,
                        cursor: "not-allowed",
                      }}
                      className={
                        media == "sm" || media == "xs"
                          ? "cursor-pointer flex justify-center border border-1 pt-2 pb-2 pl-5 pr-5 bg-[lightgray]"
                          : // ? "cursor-pointer flex justify-center border border-1 pt-2 pb-2 pl-5 pr-5"
                            "cursor-pointer flex border border-1 pt-2 pb-2 pl-5 pr-5 bg-[lightgray]"
                      }
                    >
                      <PiBarcodeBold
                        size={
                          media == "sm" || media == "xs" || media == "md"
                            ? ""
                            : 30
                        }
                        className="mr-2"
                      />
                      <h1
                        className={
                          media == "sm" || media == "xs" || media == "md"
                            ? "purchase-label text-[14px] font-medium"
                            : "purchase-label text-[18px] mt-2 font-medium"
                        }
                      >
                        Scan Barcode
                      </h1>
                    </div>
                  </Col>
                </Row>
              </Col>
            </Row>

            {/* Total section */}
            <Row className="bg-gray-50 p-2 border border-x-0 pl-5 pr-5 mt-3">
              <Col
                md={14}
                lg={14}
                xl={14}
                xxl={14}
                sm={24}
                xs={24}
                className={
                  media == "sm" || media == "xs"
                    ? "flex justify-center w-[100%] border border-b-1 border-t-0 border-x-0 pb-2"
                    : "flex justify-end"
                }
              >
                <div className="flex">
                  <h1
                    className={
                      media == "sm" || media == "xs"
                        ? "text-[14px] pr-2 purchase-label font-semibold"
                        : "text-[14px] pr-2 text-end purchase-label font-semibold"
                    }
                  >
                    SUB-Total
                  </h1>
                  {media === "sm" || media === "xs" ? (
                    ""
                  ) : (
                    <Divider
                      type={"vertical"}
                      className="total-purchase-orders-divider"
                    />
                  )}
                  {/* {media == "sm" || media == 'xs' ? "" : <Divider
                    // className="w-[110%] ml-[-24px]"
                    type={"vertical"}
                    className="total-purchase-orders-divider"
                  />} */}
                </div>
              </Col>
              <Col md={3} lg={3} xl={3} xxl={3} sm={24} xs={24}>
                <div
                  className={
                    media == "sm" || media == "xs"
                      ? "flex justify-center w-[100%] border border-b-1 border-t-0 border-x-0 pt-2 pb-2"
                      : "flex"
                  }
                >
                  <div className="flex">
                    <p className="text-[14px] pr-2 font-semibold">₹</p>
                    <h1 className="text-[14px] pr-2 text-end purchase-label font-semibold">
                      {itemSelectedRows && itemSelectedRows.length > 0
                        ? totals.discountPrice &&
                          totals.discountPrice.toFixed(2)
                        : // : itemSelectedRows.length > 1
                          // ? discountPriceTotal
                          0}
                      {/* ₹ {0} */}
                    </h1>
                  </div>
                  {media === "sm" || media === "xs" ? (
                    ""
                  ) : (
                    <Divider
                      type={"vertical"}
                      className="total-purchase-orders-divider"
                    />
                  )}
                </div>
              </Col>
              <Col md={3} lg={3} xl={3} xxl={3} sm={24} xs={24}>
                <div
                  className={
                    media == "sm" || media == "xs"
                      ? "flex justify-center w-[100%] border border-b-1 border-t-0 border-x-0 pt-2 pb-2"
                      : "flex"
                  }
                >
                  <div className="flex">
                    <p className="text-[14px] pr-2 font-semibold">₹</p>
                    <h1 className="text-[14px] pr-2 purchase-label font-semibold">
                      {itemSelectedRows &&
                      itemSelectedRows.length > 0 &&
                      totals.taxValue !== undefined
                        ? totals.taxValue && totals.taxValue.toFixed(2)
                        : // : itemSelectedRows.length > 1
                          // ? taxValueTotal
                          0}
                      {/* ₹ {taxValueTotal} */}
                    </h1>
                  </div>
                  {media === "sm" || media === "xs" ? (
                    ""
                  ) : (
                    <Divider
                      type={"vertical"}
                      className="total-purchase-orders-divider"
                    />
                  )}
                </div>
              </Col>
              <Col md={4} lg={4} xl={4} xxl={4} sm={24} xs={24}>
                <div
                  className={
                    media == "sm" || media == "xs"
                      ? "flex justify-center pt-2"
                      : "flex"
                  }
                >
                  <p className="text-[14px] pr-2 font-semibold">₹</p>
                  <h1 className="text-[14px] pr-2 purchase-label font-semibold">
                    {itemSelectedRows && itemSelectedRows.length > 0
                      ? totals.totalAmount && totals.totalAmount.toFixed(2)
                      : // : itemSelectedRows.length > 1
                        // ? selectedItemsTotal
                        0}
                    {/* ₹ {selectedItemsTotal} */}
                  </h1>
                </div>
              </Col>
            </Row>

            {/* Add notes, total section */}
            <Row className="border border-x-0 border-t-0 border-b-1">
              <Col
                span={12}
                className="border border-r-1 border-l-0 border-y-0"
              >
                <div className="p-6 border border-x-0 border-b-1 border-t-0">
                  {notesOpen === true ? (
                    <div className="mt-3">
                      <Typography className="input-label mb-1 flex justify-between">
                        Notes
                        <CloseCircleOutlined
                          onClick={() => setNotesOpen(false)}
                        />
                      </Typography>
                      <Input.TextArea
                        name="notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Enter your notes"
                        className="p-2 h-[35px] purchase-label bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                      />
                    </div>
                  ) : (
                    <div
                      onClick={() => setNotesOpen(true)}
                      className="mb-3 purchase-label text-[14px] text-[#488dff] cursor-pointer"
                    >
                      <PlusOutlined /> Add Notes
                    </div>
                  )}
                  {termsOpen === true ? (
                    <div className="mt-3">
                      <Typography className="input-label mb-1 flex justify-between">
                        Terms and Conditions{" "}
                        <CloseCircleOutlined
                          onClick={() => setTermsOpen(false)}
                        />
                      </Typography>
                      <Input.TextArea
                        name="termsConditions"
                        value={termsConditions}
                        onChange={(e) => setTermsConditions(e.target.value)}
                        placeholder="Enter your terms & conditions"
                        className="p-3 h-[35px] purchase-label bg-[#e9ecf1] border-none focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                      />
                    </div>
                  ) : (
                    <div
                      onClick={() => setTermsOpen(true)}
                      className="mt-3 purchase-label text-[14px] text-[#488dff] cursor-pointer"
                    >
                      <PlusOutlined /> Add Terms and Conditions
                    </div>
                  )}
                </div>
              </Col>
              <Col
                span={12}
                className="border border-r-1 border-l-0 border-y-0"
              >
                {/* Total , after gst section */}
                {discount && discount.value === "Display Before Tax" ? (
                  <div className="p-6 border border-x-0 border-b-1 border-t-0">
                    {discountOpen === true ? (
                      <div className="w-[100%] flex mt-4">
                        <Select
                          allowClear
                          value={discount}
                          onChange={(e, options) => {
                            setDiscount({
                              value: e,
                              label: options && options.label,
                            });
                            // const updatedRows = calculateRows(0, 0);
                            // setItemSelectedRows(updatedRows);
                          }}
                          style={{
                            width: "50%",
                            height: 35,
                          }}
                          defaultValue={"Display After Tax"}
                          options={[
                            {
                              value: "Display Before Tax",
                              label: "Display Before Tax",
                            },
                            {
                              value: "Display After Tax",
                              label: "Display After Tax",
                            },
                          ]}
                        />
                        <Tooltip
                          title="Invoice discount will be split among items in the ratio of taxable amount"
                          placement="top"
                        >
                          <InfoCircleOutlined className="ml-3 16px mr-3" />
                        </Tooltip>
                        <Input
                          name="discountPercent"
                          value={totalSectionData.discountPercent}
                          onChange={(e) => handlePurchaseChange(e)}
                          type="text"
                          disabled={
                            totalSectionData.discountPercent ||
                            discountAmountMandatory.length === 0
                              ? false
                              : true
                          }
                          prefix={"% "}
                          placeholder="0"
                          className=" w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                        />
                        <p className="pr-2 pl-2 text-[16px] pt-2">{" / "}</p>
                        <Input
                          name="discountAmount"
                          value={totalSectionData.discountAmount}
                          onChange={(e) => handlePurchaseChange(e)}
                          type="text"
                          disabled={
                            totalSectionData.discountAmount ||
                            discountAmountMandatory.length === 0
                              ? false
                              : true
                          }
                          prefix={"₹ "}
                          placeholder="0"
                          className="w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                        />
                        <CloseCircleOutlined
                          className="w-[15%] pl-5"
                          onClick={() => {
                            setTotalSectionData({
                              ...totalSectionData,
                              discountAmount: "",
                              discountPercent: "",
                            });

                            const updatedRows = calculateRows(0, 0);
                            setItemSelectedRows(updatedRows);

                            setDiscountOpen(false);
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex purchase-label text-[14px] justify-between mb-3 text-[#488dff] cursor-pointer">
                        <div onClick={() => setDiscountOpen(true)}>
                          <PlusOutlined /> Add Discount
                        </div>
                        <div>
                          <div>
                            <h1>
                              -₹.{" 0 "}
                              {/* {itemSelectedRows && itemSelectedRows.length > 0
                              ? totals.discountPrice
                              : 0} */}
                            </h1>
                          </div>
                        </div>
                      </div>
                    )}

                    {additionalChargesOpen === true ? (
                      <div className="w-[100%] flex mt-3">
                        <Input
                          name="chargesData"
                          value={totalSectionData.chargesData}
                          placeholder="Enter charge(eg: transport charge)"
                          onChange={(e) => handlePurchaseChange(e)}
                          className="w-[60%] pr-2 h-[40px] bg-[#e9ecf1] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                        />
                        <Input
                          name="additionalCharges"
                          value={totalSectionData.additionalCharges}
                          onChange={(e) => handlePurchaseChange(e)}
                          addonAfter={
                            <Select
                              allowClear
                              value={additionalOptions}
                              onChange={(e) => setAdditionalOptions(e)}
                              style={{
                                width: "160px",
                                height: 25,
                              }}
                              defaultValue={"No Tax Applicable"}
                              options={[
                                {
                                  value: "No Tax Applicable",
                                  label: "No Tax Applicable",
                                },
                              ]}
                            />
                          }
                          type="text"
                          prefix={"₹ "}
                          placeholder="0"
                          className="w-[90%] pr-3 h-[25px]"
                        />
                        <CloseCircleOutlined
                          className="w-[10%] pl-3"
                          onClick={() => setAdditionalChargesOpen(false)}
                        />
                      </div>
                    ) : (
                      <div
                        onClick={() => setAdditionalChargesOpen(true)}
                        className="flex justify-between mb-4 text-[#488dff] cursor-pointer"
                      >
                        <div className="purchase-label text-[14px]">
                          <PlusOutlined /> Add Additional Charges
                        </div>
                        <div>
                          <h1>
                            ₹.
                            {totalSectionData.additionalCharges
                              ? totalSectionData.additionalCharges
                              : 0}
                          </h1>
                        </div>
                      </div>
                    )}
                    {/* <div
                      // onClick={() => setAdditionalChargesOpen(true)}
                      className="mt-4 flex justify-between mb-3 cursor-pointer"
                    >
                      <h1 className="text-[14px] purchase-label">
                        Taxable Amount
                      </h1>
                      <p className="text-[15px] flex font-semibold">
                        ₹{" "}
                        <p className="purchase-label text-[14px] ml-1 mt-[1.5px]">
                          {" "}
                          {itemSelectedRows &&
                          itemSelectedRows.length > 0 &&
                          itemSelectedRows.length == 1
                            ? itemSelectedRows[0].salesPrice
                            : itemSelectedRows.length > 1
                            ? totals.salesPrice
                            : 0}{" "}
                        </p>
                      </p>
                    </div> */}
                    {itemSelectedRows &&
                    itemSelectedRows.length > 0 &&
                    stateId !== partyModalData.billingState ? (
                      <>
                        <div className="mt-4 mb-1 cursor-pointer">
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual = percentageValue;
                                const tavValueFinal = parseFloat(data.totalSum);
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      IGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div className="mb-3 cursor-pointer">
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual = percentageValue;
                                const tavValueFinal = parseFloat(data.totalSum);
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      IGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>{" "}
                      </>
                    ) : itemSelectedRows &&
                      itemSelectedRows.length > 0 &&
                      !isEmpty(itemSelectedRows[0].itemId) ? (
                      <>
                        <div
                          // onClick={() => setAdditionalChargesOpen(true)}
                          className="mt-4 mb-1 cursor-pointer"
                        >
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;
                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      SGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div
                          // onClick={() => setAdditionalChargesOpen(true)}
                          className="mb-3 cursor-pointer"
                        >
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      SGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div
                          // onClick={() => setAdditionalChargesOpen(true)}
                          className="mt-4 mb-1 cursor-pointer"
                        >
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      CGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div
                          // onClick={() => setAdditionalChargesOpen(true)}
                          className="mb-3 cursor-pointer"
                        >
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;

                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;

                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      CGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                      </>
                    ) : (
                      ""
                    )}
                  </div>
                ) : (
                  <div className="p-6 border border-x-0 border-b-1 border-t-0">
                    {additionalChargesOpen === true ? (
                      <div className="w-[100%] flex mt-3">
                        <Input
                          name="chargesData"
                          value={totalSectionData.chargesData}
                          placeholder="Enter charge(eg: transport charge)"
                          onChange={(e) => handlePurchaseChange(e)}
                          className="w-[60%] pr-2 h-[40px] bg-[#e9ecf1] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1]"
                        />
                        <Input
                          name="additionalCharges"
                          value={totalSectionData.additionalCharges}
                          onChange={(e) => handlePurchaseChange(e)}
                          addonAfter={
                            <Select
                              allowClear
                              value={additionalOptions}
                              onChange={(e) => setAdditionalOptions(e)}
                              style={{
                                width: "160px",
                                height: 25,
                              }}
                              defaultValue={"No Tax Applicable"}
                              options={[
                                {
                                  value: "No Tax Applicable",
                                  label: "No Tax Applicable",
                                },
                              ]}
                            />
                          }
                          type="text"
                          prefix={"₹ "}
                          placeholder="0"
                          className="w-[90%] pr-3 h-[25px]"
                        />
                        <CloseCircleOutlined
                          className="w-[10%] pl-3"
                          onClick={() => setAdditionalChargesOpen(false)}
                        />
                      </div>
                    ) : (
                      <div
                        onClick={() => setAdditionalChargesOpen(true)}
                        className="flex justify-between mb-4 text-[#488dff] cursor-pointer"
                      >
                        <div className="purchase-label text-[14px]">
                          <PlusOutlined /> Add Additional Charges
                        </div>
                        <div>
                          <h1>
                            ₹.
                            {totalSectionData.additionalCharges
                              ? totalSectionData.additionalCharges
                              : 0}
                          </h1>
                        </div>
                      </div>
                    )}
                    {/* <div
                      // onClick={() => setAdditionalChargesOpen(true)}
                      className="mt-4 flex justify-between mb-3 cursor-pointer"
                    >
                      <h1 className="text-[14px] purchase-label">
                        Taxable Amount
                      </h1>
                      <p className="text-[15px] flex font-semibold">
                        ₹{" "}
                        <p className="purchase-label text-[14px] ml-1 mt-[1.5px]">
                          {" "}
                          {itemSelectedRows &&
                          itemSelectedRows.length > 0 &&
                          itemSelectedRows.length == 1
                            ? itemSelectedRows[0].salesPrice
                            : itemSelectedRows.length > 1
                            ? totals.salesPrice
                            : 0}{" "}
                        </p>
                      </p>
                    </div> */}
                    {itemSelectedRows &&
                    itemSelectedRows.length > 0 &&
                    stateId !== partyModalData.billingState ? (
                      <>
                        <div className="mt-4 mb-1 cursor-pointer">
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual = percentageValue;
                                const tavValueFinal = parseFloat(data.totalSum);
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      IGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div className="mb-3 cursor-pointer">
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual = percentageValue;
                                const tavValueFinal = parseFloat(data.totalSum);
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      IGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>{" "}
                      </>
                    ) : itemSelectedRows &&
                      itemSelectedRows.length > 0 &&
                      !isEmpty(itemSelectedRows[0].itemId) ? (
                      <>
                        <div
                          // onClick={() => setAdditionalChargesOpen(true)}
                          className="mt-4 mb-1 cursor-pointer"
                        >
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      SGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div
                          // onClick={() => setAdditionalChargesOpen(true)}
                          className="mb-3 cursor-pointer"
                        >
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      SGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div
                          // onClick={() => setAdditionalChargesOpen(true)}
                          className="mt-4 mb-1 cursor-pointer"
                        >
                          {commonTaxes && commonTaxes.length > 0
                            ? commonTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;
                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;
                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      CGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                        <div
                          // onClick={() => setAdditionalChargesOpen(true)}
                          className="mb-3 cursor-pointer"
                        >
                          {uniqueTaxes && uniqueTaxes.length > 0
                            ? uniqueTaxes.map((data) => {
                                const percentageValue = !isNaN(data.tax)
                                  ? parseFloat(data.tax)
                                  : 0;

                                const percentageIndividual =
                                  percentageValue / 2;

                                const tavValueFinal =
                                  parseFloat(data.totalSum) / 2;

                                return (
                                  <div className="flex justify-between">
                                    <h1 className="purchase-label text-[14px]">
                                      CGST @{percentageIndividual}
                                    </h1>
                                    <p className="text-[15px] flex font-semibold">
                                      ₹{" "}
                                      <p className="purchase-label ml-1 mt-[1.5px] text-[14px]">
                                        {data.totalSum
                                          ? tavValueFinal.toFixed(2)
                                          : 0}
                                      </p>
                                    </p>
                                  </div>
                                );
                              })
                            : ""}
                        </div>
                      </>
                    ) : (
                      ""
                    )}
                    {discountOpen === true ? (
                      <div className="w-[100%] flex mt-4">
                        <Select
                          allowClear
                          value={discount}
                          onChange={(e, options) => {
                            setDiscount({
                              value: e,
                              label: options && options.label,
                            });
                            // if (options.label === "Display Before Tax") {
                            //   const updatedRows = calculateRows(
                            //     totalSectionData.discountAmount,
                            //     totalSectionData.discountPercent
                            //   );
                            //   setItemSelectedRows(updatedRows);
                            // }
                            setTotalSectionData({
                              ...totalSectionData,
                              discountAmount: 0,
                              discountPercent: 0,
                            });
                          }}
                          style={{
                            width: "50%",
                            height: 35,
                          }}
                          defaultValue={"Display After Tax"}
                          options={[
                            {
                              value: "Display Before Tax",
                              label: "Display Before Tax",
                            },
                            {
                              value: "Display After Tax",
                              label: "Display After Tax",
                            },
                          ]}
                        />
                        <Tooltip
                          title="Invoice discount will be split among items in the ratio of taxable amount"
                          placement="top"
                        >
                          <InfoCircleOutlined className="ml-3 16px mr-3" />
                        </Tooltip>
                        <Input
                          name="discountPercent"
                          value={totalSectionData.discountPercent}
                          onChange={(e) => handlePurchaseChange(e)}
                          type="text"
                          prefix={"% "}
                          placeholder="0"
                          className=" w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                        />
                        <p className="pr-2 pl-2">{" / "}</p>
                        <Input
                          name="discountAmount"
                          value={totalSectionData.discountAmount}
                          onChange={(e) => handlePurchaseChange(e)}
                          type="text"
                          prefix={"₹ "}
                          placeholder="0"
                          className="w-[40%] focus:bg-[#e9ecf1] hover:bg-[#e9ecf1] bg-[#e9ecf1] mr-2 h-[25px]"
                        />
                        <CloseCircleOutlined
                          className="w-[15%] pl-5"
                          onClick={() => {
                            setTotalSectionData({
                              ...totalSectionData,
                              discountAmount: "",
                              discountPercent: "",
                            });
                            setDiscountOpen(false);
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex justify-between mb-3 text-[#488dff] cursor-pointer">
                        <div
                          className="purchase-label text-[14px]"
                          onClick={() => setDiscountOpen(true)}
                        >
                          <PlusOutlined /> Add Discount
                        </div>
                        <div>
                          <h1>-₹.{" 0 "}</h1>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <div className="p-6 border border-x-0 border-b-1 border-t-0">
                  <div
                    // onClick={() => setAdditionalChargesOpen(true)}
                    className="w-[100%] mt-2 purchase-label flex justify-between mb-3 cursor-pointer"
                  >
                    <Checkbox
                      type="checkbox"
                      name="autoRoundfOff"
                      height={14}
                      width={14}
                      // defaultChecked
                      checked={autoRoundOff}
                      value={autoRoundOff}
                      onChange={(e) => {
                        setAutoRoundOff(e.target.checked);
                        const isAutoRoundoffAmount =
                          e.target.checked === true
                            ? parseFloat(totalAmountRoundoff - netAmount)
                            : 0;
                        if (e.target.checked === true) {
                          setTotalSectionData({
                            ...totalSectionData,
                            autoRoundOffValue: isAutoRoundoffAmount,
                          });
                        } else {
                          setTotalSectionData({
                            ...totalSectionData,
                            autoRoundOffValue: isAutoRoundoffAmount,
                          });
                        }
                      }}
                      className="w-[50%] text-[#084d7b]"
                    >
                      <p
                        style={{
                          fontFamily: "Poppins",
                        }}
                        className={
                          autoRoundOff === false
                            ? "mt-2 mb-2 text-[13px]"
                            : "mb-2 mt-3 text-[13px]"
                        }
                      >
                        {" "}
                        Auto Round Off{" "}
                      </p>
                    </Checkbox>
                    {autoRoundOff === false ? (
                      <Input
                        name="autoRoundOffValue"
                        value={totalSectionData.autoRoundOffValue}
                        onChange={(e) => handlePurchaseChange(e)}
                        addonBefore={
                          <Select
                            value={autoRoundOffMethod}
                            onChange={(e, options) =>
                              setAutoRoundOffMethod({
                                value: e,
                                label: options.label,
                              })
                            }
                            style={{
                              width: 100,
                              height: 25,
                              fontFamily: "Poppins",
                            }}
                            options={[
                              {
                                value: "add",
                                label: "+ Add",
                              },
                              {
                                value: "reduce",
                                label: "- Reduce",
                              },
                            ]}
                          />
                        }
                        type="text"
                        prefix={"₹ "}
                        placeholder="0"
                        className="w-[50%] h-[25px]"
                      />
                    ) : (
                      ""
                    )}
                  </div>
                  <div
                    // onClick={() => setAdditionalChargesOpen(true)}
                    className="mt-5 font-semibold flex justify-between mb-3 cursor-pointer"
                  >
                    <h1 className="w-[50%] purchase-label text-[14px] mt-1">
                      Total Amount
                    </h1>
                    <h1 className="text-[16px]">
                      ₹.{" "}
                      {itemSelectedRows &&
                      itemSelectedRows.length > 0 &&
                      autoRoundOff
                        ? totalAmountRoundoff
                        : itemSelectedRows &&
                          itemSelectedRows.length > 0 &&
                          !autoRoundOff
                        ? netAmount && netAmount.toFixed(2)
                        : 0}
                    </h1>
                  </div>
                </div>
                <div className="mt-3 p-3 text-[14px] mb-2 purchase-label mb-3 cursor-pointer">
                  <div className="flex justify-end">
                    <h1>Authorized signatory for</h1>
                    <p className="font-semibold ml-2">{organizationName}</p>
                  </div>
                  <div className="flex justify-end mt-2 mb-2 ml-10">
                    <Upload
                      // action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
                      listType="picture-card"
                      // fileList={fileList}
                      accept=".png, .jpeg"
                      maxCount={1}
                      onPreview={handlePreview}
                      onChange={handleImageChange}
                      showUploadList={{
                        showDownloadIcon: true,
                        showRemoveIcon: false,
                      }}
                      beforeUpload={() => false}
                      onRemove={false}
                    >
                      {fileList.length >= 1 ? null : uploadButton}
                    </Upload>
                    {previewImage == "" &&
                    updatedData !== undefined &&
                    updatePreviewImage !== "" ? (
                      <Image src={updatePreviewImage} height={50} width={100} />
                    ) : !isEmpty(previewImage) ? (
                      <Image
                        wrapperStyle={{
                          display: "none",
                        }}
                        // preview={{
                        //   visible: previewOpen,
                        //   onVisibleChange: (visible) =>
                        //     setPreviewOpen(visible),
                        //   afterOpenChange: (visible) =>
                        //     !visible && setPreviewImage(""),
                        // }}
                        src={previewImage}
                      />
                    ) : (
                      ""
                    )}
                  </div>
                </div>
              </Col>
            </Row>
          </Col>
        </div>

        {/* Custom fields modal */}
        <Modal
          open={columnSettings}
          title="Show/Hide Columns in Invoice"
          onOk={() => setColumnSettings(false)}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          className="mt-[-70px]"
          onCancel={() => setColumnSettings(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            // className="w-[110%] ml-[-24px]"
            style={{
              borderWidth: "0.2px",
              width: "110%",
              marginLeft: "-24px",
              marginTop: "-3px",
            }}
          />
          <Col className="mb-3">
            <div className="purchase-label flex uppercase text-[12px] bg-[#cdcccc63] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between">
              <h1 className="">Column Name</h1>
              <p>Show</p>
            </div>

            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>Price/ Item(₹)</h1>
              <Switch
                value={purchaseData.price}
                onChange={(checked) =>
                  setPurchaseData({
                    ...purchaseData,
                    price: checked,
                  })
                }
              />
            </div>
            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>Quantity</h1>
              <Switch
                value={purchaseData.quantity}
                onChange={(checked) =>
                  setPurchaseData({
                    ...purchaseData,
                    quantity: checked,
                  })
                }
              />
            </div>
            <div className="purchase-label mt-[-5px] flex uppercase text-[12px] bg-[#cdcccc63] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between">
              <h1 className="">Custom Column Name</h1>
              <p>Show</p>
            </div>
            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>Travel</h1>
              <Switch
                value={purchaseData.travel}
                onChange={(checked) =>
                  setPurchaseData({
                    ...purchaseData,
                    travel: checked,
                  })
                }
              />
            </div>
            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>Batch No</h1>
              <Switch
                value={""}
                onChange={(checked) =>
                  setPurchaseData({
                    ...purchaseData,
                    batch: checked,
                  })
                }
              />
            </div>
            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>Expiry Date</h1>
              <Switch
                value={purchaseData.expiryDate}
                onChange={(checked) =>
                  setPurchaseData({
                    ...purchaseData,
                    expiryDate: checked,
                  })
                }
              />
            </div>
            <div
              className={
                "purchase-label flex text-[12px] bg-[white] mb-1 p-2 border border-b-1 border-x-0 border-t-0 justify-between"
              }
            >
              <h1>mfgDate</h1>
              <Switch
                value={purchaseData.mfgDate}
                onChange={(checked) =>
                  setPurchaseData({
                    ...purchaseData,
                    mfgDate: checked,
                  })
                }
              />
            </div>
          </Col>
          <Col
            span={24}
            className="mt-3 mb-2 flex bg-[#ffb8001a] purchase-label text-[10px] terms-conditions-card mb-3 mt-1 pr-3"
          >
            <h1 className="flex font-bold ml-10">
              <p className="flex font-medium ml-2">
                To add Custom Item Columns - Go to Item settings from
                <p className="cursor-pointer flex ml-1 text-[blue]">
                  Items page (click here)
                </p>
              </p>
            </h1>
          </Col>
        </Modal>
        {/* settings Field Modal */}
        <Modal
          open={settingsFieldModal}
          title={
            <span className="font-label">Quick Purchase Orders Settings</span>
          }
          onOk={createPrefixSettings}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          okButtonProps={{
            disabled: isPrefixButtonDisabled ? true : false,
          }}
          onCancel={handleCancel}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
          <Col span={24}>
            <div className="w-[100%] flex justify-between mb-2 mt-[-15px]">
              <h1 className="purchase-label text-[16px]">
                Purchase Order Prefix & Invoice Number
              </h1>
              <Switch
                value={invoiceShow}
                onChange={(checked) => setInvoiceShow(checked)}
              />
            </div>
            {invoiceShow ? (
              <Row className="mt-2">
                <Col span={8} className="pr-3">
                  <Typography className="mb-1 purchase-label">
                    Prefix
                  </Typography>

                  <Input
                    name="prefix"
                    value={purchaseSettings.prefix}
                    onChange={(e) => handleChange(e)}
                    placeholder="Enter Prefix"
                    className="p-2"
                  />
                  {prefixValidations === true &&
                  invoiceShow &&
                  isEmpty(purchaseSettings.prefix) ? (
                    <p className="text-[red] text-[12px]">
                      The Prefix field is required
                    </p>
                  ) : (
                    ""
                  )}
                </Col>
                <Col span={8}>
                  <Typography className="mb-1 purchase-label">
                    Sequence Number
                  </Typography>

                  <Input
                    name="seqNo"
                    value={purchaseSettings.seqNo}
                    onChange={(e) => handleChange(e)}
                    placeholder="Enter Seq No"
                    className="p-2"
                  />
                  {prefixValidations === true &&
                  invoiceShow &&
                  isEmpty(purchaseSettings.seqNo) ? (
                    <p className="text-[red] text-[12px]">
                      The seq no field is required
                    </p>
                  ) : (
                    ""
                  )}
                </Col>
                <Col span={24} className="mt-2">
                  <Typography className="mb-1 purchase-label">
                    Purchase Order Number:{" "}
                    {purchaseSettings.prefix
                      ? purchaseSettings.prefix + "" + purchaseSettings.seqNo
                      : ""}
                  </Typography>
                </Col>
              </Row>
            ) : (
              ""
            )}
          </Col>

          <Divider
            style={{ borderWidth: "0.2px", width: "110%", marginLeft: "-24px" }}
          />
        </Modal>

        {/* create party modal */}

        <Modal
          open={createPartyModal}
          title={
            partyMode === "Update" ? (
              <span className="font-label">Update New Vendor</span>
            ) : (
              <span className="font-label">Create New Vendor</span>
            )
          }
          onOk={() => {
            if (partyMode === "Update") {
              updateVendorApi();
            } else {
              createVendorApi();
            }
          }}
          closeIcon
          maskClosable={false}
          okText={partyMode === "Update" ? "Update" : "Save"}
          width={600}
          okButtonProps={{
            disabled: isVendorButtonDisabled ? true : false,
          }}
          className="mt-[-70px]"
          onCancel={() => setCreatePartyModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{ borderWidth: "0.2px", width: "109%", marginLeft: "-24px" }}
          />
          <Col span={24}>
            <Row className="mt-2 mb-2">
              <Col span={24} className="">
                <Typography className="text-[gray] input-required-label uppercase flex">
                  Vendor Name <p className="text-[red]">*</p>
                </Typography>
                <Input
                  name="vendorName"
                  value={partyModalData.vendorName}
                  onChange={(e) => handleModalChange(e)}
                  placeholder="Enter name"
                  className="p-2"
                />
                <p className="text-start text-[red] mt-2 mb-3">
                  {addressValidations == true &&
                  isEmpty(partyModalData.vendorName)
                    ? "The vendor name field is required"
                    : ""}
                </p>
              </Col>
              <Col span={24} className="mt-2">
                <Typography className="text-[gray] input-label mb-1 uppercase">
                  Mobile Number
                </Typography>
                <Input
                  name="mobile"
                  value={partyModalData.mobile}
                  onChange={(e) => handleModalChange(e)}
                  placeholder="Enter Mobile No"
                  maxLength={10}
                  className="p-2"
                />
              </Col>
              <Col span={24} className="mt-3">
                <div className="">
                  {addAddressShow === true ? (
                    <Row>
                      <Col
                        span={24}
                        className="mt-2 bg-[#f3f3f3] rounded-md p-2 flex justify-between cursor-pointer"
                      >
                        <h1>Add Address</h1>
                        <p
                          className="text-[#df121c]"
                          onClick={() => setAddAddressShow(false)}
                        >
                          Remove
                        </p>
                      </Col>
                      <Col span={24} className="mt-3">
                        <Typography className="text-[gray] flex input-required-label uppercase">
                          Billing Address
                          <p className="text-[#df121c]">*</p>
                        </Typography>
                        <Input.TextArea
                          name="billingAddress"
                          value={partyModalData.billingAddress}
                          onChange={(e) => handleModalChange(e)}
                          placeholder="Enter Billing Address"
                          className="p-3 h-[35px]"
                        />
                        <p className="text-start text-[red] mt-2 mb-3">
                          {addressValidations == true &&
                          isEmpty(partyModalData.billingAddress)
                            ? "The billing address field is required"
                            : ""}
                        </p>
                      </Col>
                      <Col span={12} className="mt-2 pr-3">
                        <Typography className="text-[gray] input-label uppercase mb-1">
                          State
                        </Typography>
                        <Select
                          allowClear
                          style={{
                            width: 250,
                            height: 40,
                          }}
                          value={stateData}
                          onChange={(e) => setStateData(e)}
                          placeholder="Select State"
                          options={
                            recordsMetaData ? recordsMetaData.stateOptions : []
                          }
                        />
                        <p className="text-start text-[red] mt-2 mb-3">
                          {addressValidations == true && isEmpty(stateData)
                            ? "The state field is required"
                            : ""}
                        </p>
                      </Col>
                      <Col span={12} className="mt-2 pl-3">
                        <Typography className="text-[gray] input-label uppercase mb-1">
                          Pincode
                        </Typography>
                        <Input
                          name="pincode"
                          value={pincode}
                          onChange={(e) => {
                            const name = "pincode";
                            const validationRules = {
                              pincode: /^[0-9]*$/,
                            };
                            if (validationRules[name]) {
                              if (
                                validationRules[name].test(e.target.value) ||
                                e.target.value === ""
                              ) {
                                setPincode(e.target.value);
                              }
                            }

                            axios
                              .get(
                                `https://api.postalpincode.in/pincode/${e.target.value}`
                              )
                              .then((res) => {
                                //console.log(res, "res");
                                if (e.target.value.length === 6) {
                                  setPartyModalData({
                                    ...partyModalData,
                                    cityName:
                                      res &&
                                      res.data &&
                                      res.data.length > 0 &&
                                      res.data[0].PostOffice !== null
                                        ? res.data[0].PostOffice[0].District
                                        : "",
                                  });
                                } else {
                                  setPartyModalData({
                                    ...partyModalData,
                                    cityName: "",
                                  });
                                }
                              });
                          }}
                          maxLength={6}
                          placeholder="Enter pincode"
                          className="p-2 text-semibold"
                        />
                        <p className="text-start text-[red] mt-2 mb-3">
                          {addressValidations == true && isEmpty(pincode)
                            ? "The pincode field is required"
                            : ""}
                        </p>
                      </Col>
                      <Col span={24} className="mt-2">
                        <Typography className="text-[gray] input-label uppercase">
                          City
                        </Typography>
                        <Input
                          name="cityName"
                          value={partyModalData.cityName}
                          onChange={(e) => handleModalChange(e)}
                          placeholder="Enter City"
                          className="p-2 text-semibold"
                        />
                      </Col>
                      <Col span={24} className="mt-3 mb-1">
                        <div className="flex">
                          <Checkbox
                            type="checkbox"
                            name="sameAs"
                            height={14}
                            width={14}
                            defaultChecked
                            value={sameAs}
                            onChange={(e) => setSameAs(e.target.checked)}
                            className="text-[#084d7b]"
                          >
                            Same as Billing Address
                          </Checkbox>
                        </div>
                      </Col>
                    </Row>
                  ) : (
                    <div
                      onClick={() => setAddAddressShow(true)}
                      className="mb-3 text-[#488dff] cursor-pointer"
                    >
                      <PlusOutlined /> Add Address (Optional)
                    </div>
                  )}
                  {addGstShow === true ? (
                    <Row>
                      <Col
                        span={24}
                        className="mt-2 bg-[#f3f3f3] rounded-md p-2 flex justify-between cursor-pointer"
                      >
                        <h1>Add GST (Optional)</h1>
                        <p
                          className="text-[#df121c]"
                          onClick={() => setAddGstShow(false)}
                        >
                          Remove
                        </p>
                      </Col>

                      <Col span={24} className="mt-2">
                        <Typography className="text-[gray] input-label uppercase">
                          GSTIN
                        </Typography>
                        <Input
                          name="gstIn"
                          value={partyModalData.gstIn}
                          onChange={(e) => handleModalChange(e)}
                          placeholder="Enter gstIn"
                          className="p-2 text-semibold"
                        />
                      </Col>
                    </Row>
                  ) : (
                    <div
                      onClick={() => setAddGstShow(true)}
                      className="mt-3 text-[#488dff] cursor-pointer"
                    >
                      <PlusOutlined /> Add GSTIN (Optional)
                    </div>
                  )}
                </div>
              </Col>
            </Row>
          </Col>
          <Col
            span={24}
            className="mt-3 mb-2 bg-[#ffb8001a] purchase-label text-[12px] terms-conditions-card pr-3"
          >
            <h1 className="flex justify-center font-bold ml-15">
              <p className="flex font-medium ml-2">
                You can add Custom Fields from
                <p className="cursor-pointer flex ml-1 text-[blue]">
                  Party settings
                </p>
              </p>
            </h1>
          </Col>

          <Divider
            style={{ borderWidth: "0.2px", width: "109%", marginLeft: "-24px" }}
          />
        </Modal>

        {/* create party modal */}

        <Modal
          open={createShippingModal}
          title={"Change Shipping Address"}
          onOk={() => {
            setCreateShippingModal(false);
            if (partyCheckedId) {
              toast.success("Shipping address selected successfully");
            }
          }}
          closeIcon
          maskClosable={false}
          okText={"Done"}
          width={600}
          className="mt-[-70px]"
          onCancel={() => setCreateShippingModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{
              borderWidth: "0.2px",
              marginTop: "2px",
              width: "108.5%",
              marginLeft: "-24px",
            }}
          />
          <Col span={24} className="mt-[-8px]">
            <Row
              style={{
                fontFamily: "Poppins",
                borderBottomWidth: "0.1px",
                width: "108.5%",
                marginLeft: "-24px",
              }}
              className="text-[12px] font-semobild p-2"
            >
              <Col
                style={{ fontFamily: "Poppins", paddingLeft: "10px" }}
                span={16}
              >
                Address
              </Col>
              <Col style={{ fontFamily: "Poppins" }} span={6}>
                Edit
              </Col>
              <Col style={{ fontFamily: "Poppins" }} span={2}>
                Select
              </Col>
            </Row>
            <>
              {partyAddressData &&
              partyAddressData.length > 0 &&
              partyAddressData[0].address1 ? (
                partyAddressData.map((data, index) => {
                  //console.log(data, "parties address");
                  const address =
                    data.address1 +
                    " " +
                    data.city +
                    ", " +
                    data.stateName +
                    ", " +
                    data.pincode;

                  return (
                    <Row
                      key={index}
                      style={{
                        borderBottomWidth: "0.1px",
                        width: "108.5%",
                        marginLeft: "-24px",
                      }}
                      className="text-[12px] font-semobild p-2"
                    >
                      <Col span={16} className="pl-2">
                        {address ? address : ""}
                      </Col>
                      <Col span={6}>
                        <EditOutlined
                          className="text-[18px]"
                          onClick={() => {
                            setCreateNewShippingModal(true);
                            setNewShippingData({
                              _id: data._id,
                              ...newShippingData,
                              cityName: data.city,
                              billingAddress: data.address1,
                              state: data.state,
                              totalAddress: address,
                            });
                          }}
                        />
                      </Col>
                      <Col span={2}>
                        <Radio
                          onClick={() => {
                            setPartyCheckedId(data._id);

                            setPartyModalData({
                              ...partyModalData,
                              _id: data._id,
                              cityName: data.city,
                              billingAddress: data.address1,
                              state: data.state,
                              totalAddress: address,
                            });
                            setNewShippingData({
                              ...newShippingData,
                              _id: data._id,
                              cityName: data.city,
                              billingAddress: data.address1,
                              state: data.state,
                              totalAddress: address,
                            });
                          }}
                          checked={partyCheckedId == data._id ? true : false}
                          onChange={(e) => {
                            setPartyCheckedId(data._id);
                            if (e.target.checked) {
                              setPartyModalData({
                                ...partyModalData,
                                cityName: data.city,
                                billingAddress: data.address1,
                                state: data.state,
                                totalAddress: address,
                              });
                              setNewShippingData({
                                ...newShippingData,
                                cityName: data.city,
                                billingAddress: data.address1,
                                state: data.state,
                                totalAddress: address,
                              });
                            }
                          }}
                        />
                      </Col>
                    </Row>
                  );
                })
              ) : (
                <Row className="text-center">No data found</Row>
              )}
            </>
          </Col>
          <Col
            span={24}
            className="mt-1 mb-2 text-[#4096ff] purchase-label text-[12px] purchase-terms-conditions-card pr-3"
          >
            <h1
              onClick={() => {
                setCreateNewShippingModal(true);
                setNewShippingData({
                  ...newShippingData,
                  _id: "",
                  cityName: "",
                  billingAddress: "",
                  state: "",
                  totalAddress: "",
                });
                setShippingPincode("");
                setShippingState([]);
              }}
              className="flex cursor-pointer font-semibold text-[12px]"
            >
              + Add New Shipping Address
            </h1>
          </Col>
          <Divider
            style={{
              borderWidth: "0.2px",
              marginBottom: "2px",
              width: "108.5%",
              marginLeft: "-24px",
            }}
          />
        </Modal>

        {/* Billing modal */}
        <Modal
          open={createNewShippingModal}
          title={
            !isEmpty(newShippingData._id)
              ? "Update Shipping Address"
              : "Add Shipping Address"
          }
          closeIcon
          maskClosable={false}
          okText={!isEmpty(newShippingData._id) ? "Update" : "Save"}
          onClose={() => setCreateNewShippingModal(false)}
          onCancel={() => setCreateNewShippingModal(false)}
          onOk={
            !isEmpty(newShippingData._id)
              ? billingAddressUpdate
              : billingAddressSubmit
          }
          okButtonProps={{
            disabled: billingAddressButtonDisabled ? true : false,
          }}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
          width={600}
        >
          <Divider
            style={{
              borderWidth: "0.2px",
              width: "108.5%",
              marginLeft: "-24px",
            }}
          />

          <Row>
            <Col span={24}>
              <Typography className="parties-input-required-label">
                Street Address <p className="text-[red] mx-1">*</p>
              </Typography>
              <Input.TextArea
                name="billingAddress"
                value={newShippingData.billingAddress}
                onChange={(e) => handleShippingModalChange(e)}
                placeholder="Enter Street Address"
                className="pt-2 pb-5 text-semibold"
              />
            </Col>
            <Col span={12} className="mt-1">
              <Typography className="parties-input-required-label">
                State<p className="text-[red] mx-1">*</p>
              </Typography>
              <Select
                allowClear
                style={{
                  width: 250,
                  height: 40,
                }}
                value={shippingState}
                onChange={(e) => setShippingState(e)}
                placeholder="Select State"
                options={recordsMetaData ? recordsMetaData.stateOptions : []}
              />
            </Col>
            <Col span={12} className="mt-2">
              <Typography className="parties-input-required-label">
                Pincode <p className="text-[red] mx-1">*</p>
              </Typography>
              <Input
                name="shippingPincode"
                value={shippingPincode}
                onChange={(e) => {
                  const name = "shippingPincode";
                  const validationRules = {
                    shippingPincode: /^[0-9]*$/,
                  };
                  if (validationRules[name]) {
                    if (
                      validationRules[name].test(e.target.value) ||
                      e.target.value === ""
                    ) {
                      setShippingPincode(e.target.value);
                    }
                  }

                  axios
                    .get(
                      `https://api.postalpincode.in/pincode/${e.target.value}`
                    )
                    .then((res) => {
                      //console.log(res, "res");
                      if (e.target.value.length === 6) {
                        setNewShippingData({
                          ...newShippingData,
                          cityName:
                            res &&
                            res.data &&
                            res.data.length > 0 &&
                            res.data[0].PostOffice !== null
                              ? res.data[0].PostOffice[0].District
                              : "",
                        });
                      } else {
                        setNewShippingData({
                          ...newShippingData,
                          cityName: "",
                        });
                      }
                    });
                }}
                maxLength={6}
                placeholder="Enter pincode"
                className="p-2 text-semibold"
              />
            </Col>
            <Col span={24} className="mt-2">
              <Typography className="parties-input-label">City</Typography>
              <Input
                name="cityName"
                value={newShippingData.cityName}
                onChange={(e) => handleShippingModalChange(e)}
                placeholder="Enter City"
                className="p-2 text-semibold"
              />
            </Col>
          </Row>

          <Divider
            style={{
              borderWidth: "0.2px",
              width: "108.5%",
              marginLeft: "-24px",
            }}
          />
        </Modal>

        {/* item create Modal */}
        <Modal
          open={itemModal}
          title={<span className="font-label">Add Items</span>}
          onOk={() => {
            setItemModal(false);
            // setPurchaseItemSelect(true);
            // if(itemSelectedRows.length > 0 && itemModal == false) {
            dispatch(loadPurchaseRecordsMetaData());

            // }
          }}
          closeIcon
          maskClosable={false}
          okText={"Done"}
          width={"80%"}
          className="mt-[-40px]"
          onCancel={() => setItemModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider className="purchase-divider" />
          <Col span={24} className="mt-[-10px]">
            <Row>
              <Col span={8} className="pr-3">
                <AutoComplete
                  style={{
                    width: 170,
                    marginRight: "10px",

                    fontFamily: "Poppins",
                  }}
                >
                  <Input.Search
                    size="large"
                    placeholder="Search Item"
                    style={{
                      fontFamily: "Poppins",
                    }}
                    name="itemSearch"
                    value={itemSearch}
                    onChange={(e) => handleItemSearch(e)}
                  />
                </AutoComplete>
              </Col>
              {scanQrModal === true ? (
                <Col span={6} className="pr-3"></Col>
              ) : (
                <Col span={6} className="pr-3">
                  <Select
                    style={{
                      width: 220,
                      height: 40,
                    }}
                    value={itemCategory}
                    onChange={(e) => {
                      setItemCategory(e);
                      //console.log(e, "category");
                      if (!isEmpty(e)) {
                        const filterRows =
                          itemRows.length > 0 &&
                          itemRows.filter((data) => data.categoryId === e);
                        // console.log(filterRows, "filterRows");
                        const filteredData =
                          filterRows.length > 0 && filterRows;
                        setItemRows(filteredData);
                      }
                    }}
                    suffixIcon={
                      !isEmpty(itemCategory) ? (
                        <CloseCircleOutlined
                          onClick={() => {
                            setItemCategory([]);
                            setItemRows(itemsDataTable);
                          }}
                          className="text-[12px]"
                        />
                      ) : (
                        <SearchOutlined className="text-[12px]" />
                      )
                    }
                    onSearch={true}
                    placeholder="Select Categories"
                    dropdownRender={(menu) => (
                      <>
                        {menu}
                        <Divider
                          style={{
                            margin: "8px 0",
                          }}
                        />
                        <div className="w-[100%]">
                          <Button
                            type="dashed"
                            className="w-[100%]"
                            icon={<PlusOutlined />}
                            onClick={() => {
                              setItemCategoryModal(true);
                              setCategoryAdditionalFields(false);
                            }}
                          >
                            Add item
                          </Button>
                        </div>
                      </>
                    )}
                    options={categoryOptions}
                  />
                </Col>
              )}

              <Col span={10}>
                {" "}
                <div
                  onClick={() => setCreateItemModal(true)}
                  className="w-[100%] border text-[#1677ff] purchase-label border-blue-400 text-center  rounded-md pl-8 pr-8 p-2 cursor-pointer"
                >
                  <PlusOutlined className="mr-1" /> Create New Item
                </div>
              </Col>
            </Row>
            <Row>
              <Col
                span={24}
                className={
                  itemRows && (itemRows.length === 1 || itemRows.length === 2)
                    ? "add-purchase-invoice-serial-main-details"
                    : "add-purchase-invoice-serial-item-main mt-3"
                }
              >
                <table
                  className={
                    itemRows && (itemRows.length === 1 || itemRows.length === 2)
                      ? "add-purchase-invoice-item-main-two-array"
                      : "add-purchase-invoice-item-main table-responsive"
                  }
                >
                  <thead>
                    <tr>
                      <th className="table-purchase-head uppercase text-[12px] font-medium">
                        Item Name
                      </th>
                      <th className="table-purchase-head uppercase text-[12px] font-medium">
                        Item Code
                      </th>
                      <th className="table-purchase-head uppercase text-[12px] font-medium">
                        Sales Price
                      </th>
                      {purchaseColumn === true ? (
                        ""
                      ) : (
                        <th className="table-purchase-head mt-1 flex uppercase text-[12px] font-medium">
                          <h1> Purchase Price </h1>{" "}
                          <CloseCircleOutlined
                            onClick={() => setPurchasePriceModal(true)}
                            className="text-[10px] ml-2 text-[black]"
                          />
                        </th>
                      )}

                      <th className="table-purchase-head uppercase text-[12px] font-medium">
                        Current Stock
                      </th>
                      <th className="table-purchase-head uppercase text-[12px] font-medium">
                        Quantity
                      </th>

                      {/* <th className="table-head uppercase text-[12px] font-medium">
                        <div
                          className="cursor-pointer"
                          onClick={() => setColumnSettings(true)}
                        >
                          
                        </div>
                      </th> */}
                    </tr>
                  </thead>
                  <tbody>
                    {scanQrModal === true ? (
                      <tr key={0} className="text-center">
                        <td
                          colSpan={7}
                          className="cursor-pointer text-center pt-5 pb-5 pl-5 pr-5"
                        >
                          <Image
                            src={qrCodeLogo}
                            preview={false}
                            width={350}
                            height={100}
                          />
                        </td>
                      </tr>
                    ) : (
                      <>
                        {itemRows &&
                        itemRows.length > 0 &&
                        itemRows[0].itemName ? (
                          itemRows.map((data, index) => {
                            const quantitySelected =
                              itemSelectedRows &&
                              itemSelectedRows.length >= 1 &&
                              itemSelectedRows[0].itemId &&
                              itemSelectedRows.find(
                                (item) => item._id == data._id
                              );
                            data.quantityCount =
                              !isEmpty(quantitySelected) &&
                              quantitySelected.quantityCount
                                ? quantitySelected.quantityCount
                                : data.quantityCount;
                            return (
                              <tr
                                key={index}
                                className="table-purchase-orders-row"
                              >
                                <td
                                  className="table-purchase-data flex"
                                  // onClick={() => setExpandable(true)}
                                >
                                  <Checkbox
                                    type="checkbox"
                                    name="itemChecked"
                                    height={14}
                                    width={14}
                                    // defaultChecked
                                    checked={
                                      data.quantityCount !== 0 ||
                                      // ||
                                      itemSelectedRows.some(
                                        (selected) => selected._id == data._id
                                      )
                                    }
                                    value={data.itemChecked}
                                    onChange={(e) =>
                                      handleItemChange(
                                        e,
                                        "itemChecked",
                                        index,
                                        data
                                      )
                                    }
                                    className="mr-2 text-[#084d7b]"
                                  />
                                  <p className="mt-1">{data.itemName}</p>
                                </td>
                                <td className="table-purchase-data">
                                  {data.itemCode}
                                </td>
                                <td className="table-purchase-data">
                                  {data.salesPrice
                                    ? parseFloat(data.salesPrice).toFixed(2)
                                    : // ? parseInt(data.salesPrice).toFixed(2)
                                      ""}
                                </td>
                                {purchaseColumn === true ? (
                                  ""
                                ) : (
                                  <td className="table-purchase-data">
                                    {data.purchasePrice // ? parseInt(data.purchasePrice)
                                      ? parseInt(data.purchasePrice).toFixed(2)
                                      : ""}
                                  </td>
                                )}

                                <td className="uppercase font-semibold table-purchase-data">
                                  {/* {data.itemName === "Fish" ? (
                                    <div
                                      // onClick={() => setBatchingModal(true)}
                                      className="w-[100%] border font-medium text-[#1677ff] border-blue-400 text-center  rounded-md pl-8 pr-8 p-2 cursor-pointer"
                                    >
                                      <PlusOutlined className="mr-1" /> Create
                                      New Batch
                                    </div>
                                  ) : ( */}
                                  {data.stockQTY}
                                  {/* )} */}
                                </td>
                                <td className="table-purchase-data">
                                  {data.batchDetails &&
                                  data.batchDetails.length > 0 ? (
                                    <div className="w-[100%] flex justify-between border border-1 text-center rounded-md p-1 cursor-pointer">
                                      <div className="flex w-[45%]">
                                        <p
                                          onClick={() => {
                                            if (data.serialDetails.length > 0) {
                                              setSerialModal(true);
                                              setSerialDetailsArray(data);
                                              // setSerialDetailsRows(
                                              //   data.serialDetails
                                              // );
                                            } else {
                                              data.quantityCount = parseFloat(
                                                data.quantityCount - 1
                                              );
                                              let newSelecteds = [];
                                              newSelecteds =
                                                data.quantityCount < 1
                                                  ? itemSelectedRows.filter(
                                                      (item) =>
                                                        item._id !== data._id
                                                    )
                                                  : data.quantityCount >= 1 &&
                                                    newSelecteds.concat(
                                                      itemSelectedRows,
                                                      data
                                                    );

                                              const itemSelectedFilteredRows =
                                                newSelecteds &&
                                                newSelecteds.length > 0
                                                  ? newSelecteds.filter(
                                                      (data) =>
                                                        !isEmpty(data.itemName)
                                                    )
                                                  : [];

                                              const itemSelectedArrays =
                                                newSelecteds &&
                                                itemSelectedFilteredRows &&
                                                itemSelectedFilteredRows.length >
                                                  0
                                                  ? itemSelectedFilteredRows.map(
                                                      (data, index) => {
                                                        const discountedPrice =
                                                          data.quantityCount &&
                                                          data.purchasePrice &&
                                                          data.isWithTax ===
                                                            true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.purchasePriceValue
                                                              )
                                                            : !isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.purchasePrice &&
                                                              (data.isWithoutTax ===
                                                                "" ||
                                                                data.isWithoutTax ===
                                                                  true)
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.purchasePrice
                                                              )
                                                            : isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.purchasePrice !==
                                                                0
                                                            ? data.purchasePrice
                                                            : 0;
                                                        const discountPriceValue =
                                                          data.discountPrice !==
                                                          ""
                                                            ? Number(
                                                                data.discountPrice
                                                              )
                                                            : 0;
                                                        const totalPriceData =
                                                          data.discountPrice !==
                                                            "" &&
                                                          data.discountPrice > 0
                                                            ? parseFloat(
                                                                discountedPrice -
                                                                  discountPriceValue
                                                              )
                                                            : discountedPrice;
                                                        const taxPercentValues =
                                                          parseFloat(
                                                            data.taxPercentageName
                                                          );
                                                        const taxPercentNameValues =
                                                          parseFloat(
                                                            data.taxPercentageValue
                                                          );
                                                        const taxItemValue =
                                                          data.taxPercentageName
                                                            ? parseFloat(
                                                                totalPriceData *
                                                                  taxPercentValues
                                                              )
                                                            : parseFloat(
                                                                totalPriceData *
                                                                  taxPercentNameValues
                                                              );

                                                        const gstInclusion =
                                                          data.taxPercentageValue
                                                            ? Number(100) +
                                                              Number(
                                                                data.taxPercentageValue
                                                              )
                                                            : Number(100) +
                                                              Number(
                                                                data.taxPercentageName
                                                              );
                                                        const taxPriceData =
                                                          data.purchasePrice ==
                                                          0
                                                            ? 0
                                                            : (data &&
                                                                data.taxPercentageName ===
                                                                  "Exempted") ||
                                                              (data &&
                                                                data.taxPercentageName ===
                                                                  "None")
                                                            ? 0
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              (data.isWithoutTax ==
                                                                "" ||
                                                                data.isWithoutTax ==
                                                                  true)
                                                            ? parseFloat(
                                                                taxItemValue /
                                                                  100
                                                              )
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              data.isWithTax ==
                                                                true
                                                            ? Number(
                                                                taxItemValue
                                                              ) /
                                                              Number(
                                                                gstInclusion
                                                              ).toFixed(2)
                                                            : 0;

                                                        const purchasePrice =
                                                          data.isWithTax == true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.purchasePriceValue -
                                                                  taxPriceData
                                                              )
                                                            : data.isWithoutTax ==
                                                              true
                                                            ? data.purchasePrice
                                                            : data.purchasePrice;
                                                        const totalSetAmountData =
                                                          taxPriceData !==
                                                            undefined &&
                                                          data.isWithoutTax ==
                                                            true
                                                            ? parseFloat(
                                                                totalPriceData +
                                                                  taxPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined &&
                                                              data.discountPrice >
                                                                0
                                                            ? Number(
                                                                totalPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined
                                                            ? Number(
                                                                purchasePrice
                                                              ) +
                                                              Number(
                                                                taxPriceData
                                                              )
                                                            : totalPriceData;
                                                        const totalPrice =
                                                          totalSetAmountData;

                                                        return {
                                                          index: index + 1,
                                                          itemName:
                                                            data.itemName,
                                                          itemNameValue:
                                                            data.itemName,
                                                          itemDescription:
                                                            data.itemDescription,
                                                          itemChecked:
                                                            data.quantityCount <
                                                            1
                                                              ? false
                                                              : true,
                                                          itemId: data.itemId,
                                                          _id: data._id,
                                                          itemCode:
                                                            data.itemCode
                                                              ? data.itemCode
                                                              : "--",
                                                          salesPrice:
                                                            data.salesPrice
                                                              ? data.salesPrice
                                                              : "",
                                                          purchasePrice:
                                                            data.purchasePrice
                                                              ? parseFloat(
                                                                  purchasePrice
                                                                ).toFixed(2)
                                                              : 0,
                                                          purchasePriceValue:
                                                            data.purchasePrice
                                                              ? parseFloat(
                                                                  data.purchasePriceValue
                                                                ).toFixed(2)
                                                              : "",
                                                          isWithTax:
                                                            data.isWithTax
                                                              ? data.isWithTax
                                                              : "",
                                                          isWithoutTax:
                                                            data.isWithoutTax
                                                              ? data.isWithoutTax
                                                              : "",
                                                          stockQTY:
                                                            data.noofStock
                                                              ? data.noofStock
                                                              : "--",
                                                          batchDetails:
                                                            data.batchDetails,
                                                          createdAt:
                                                            data.createdAt,
                                                          createdBy:
                                                            data.createdBy,
                                                          customFields:
                                                            data.customFields,
                                                          categoryId:
                                                            data.categoryId,
                                                          categoryName:
                                                            data.categoryName,
                                                          categoryNameValue:
                                                            data.categoryName,
                                                          taxPercentageId:
                                                            data.taxPercentageId !==
                                                              null ||
                                                            data.taxPercentageId !==
                                                              undefined
                                                              ? data.taxPercentageId
                                                              : "66f68f17cf8942d1531c55f4",
                                                          taxPercentageName:
                                                            data.taxPercentageName !==
                                                              null ||
                                                            data.taxPercentageName !==
                                                              undefined
                                                              ? data.taxPercentageName
                                                              : "0%",
                                                          taxPercentageValue:
                                                            data.taxPercentageValue,
                                                          serialMeasuringId:
                                                            data.serialMeasuringId,
                                                          serialMeasuringName:
                                                            data.serialMeasuringName,
                                                          image: data.image,
                                                          itemCodeValue:
                                                            data.itemCode,
                                                          salesPriceValue:
                                                            data.salesPrice,
                                                          // purchasePriceValue:
                                                          //   data.purchasePrice &&
                                                          //   parseFloat(
                                                          //     data.purchasePrice
                                                          //   ).toFixed(2),
                                                          discountPrice:
                                                            data.discountPrice
                                                              ? data.discountPrice
                                                              : 0,
                                                          discountPercentage:
                                                            data.discountPercentage
                                                              ? data.discountPercentage
                                                              : 0,
                                                          taxPercentage:
                                                            data.taxPercentage,
                                                          taxValue:
                                                            taxPriceData,
                                                          totalAmount:
                                                            totalPrice &&
                                                            parseFloat(
                                                              totalPrice
                                                            ).toFixed(2),
                                                          quantityCount:
                                                            data.quantityCount
                                                              ? data.quantityCount
                                                              : 1,
                                                          categoryIdValue:
                                                            data.categoryId,
                                                          hsnCode: data.hsnCode,
                                                          descriptionValue:
                                                            data.description,
                                                          isProduct:
                                                            data.isProduct,
                                                          isService:
                                                            data.isService,
                                                          measuringId:
                                                            data.measuringId,
                                                          description:
                                                            data.description,
                                                          serialDetails:
                                                            data.serialDetails,
                                                          updatedAt:
                                                            data.updatedAt,
                                                          status: data.status,
                                                        };
                                                      }
                                                    )
                                                  : [];

                                              const filteredData =
                                                Object.values(
                                                  itemSelectedArrays.reduce(
                                                    (acc, item) => {
                                                      if (
                                                        !acc[item._id] ||
                                                        acc[item._id]
                                                          .quantityCount >
                                                          item.quantityCount
                                                      ) {
                                                        acc[item._id] = item;
                                                      }
                                                      return acc;
                                                    },
                                                    {}
                                                  )
                                                );
                                              setItemSelectedRows(filteredData);
                                              setPageRender(!pageRender);
                                            }
                                          }}
                                          className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                        >
                                          <h1 className="text-[15px] purchase-label font-semibold">
                                            -
                                          </h1>
                                        </p>
                                        <h1 className="text-[14px] font-semibold purchase-label pt-1 pr-3 pl-3">
                                          {data.quantityCount}
                                        </h1>
                                        <p
                                          onClick={() => {
                                            if (data.serialDetails.length > 0) {
                                              setSerialModal(true);
                                              setSerialDetailsArray(data);
                                              // setSerialDetailsRows(
                                              //   data.serialDetails
                                              // );
                                              setSerialData([
                                                {
                                                  serialNo: "",
                                                  date: moment().format(
                                                    "Do MMM YYYY"
                                                  ),
                                                },
                                              ]);
                                              setSerialOpenStock("");
                                            } else {
                                              data.quantityCount = parseFloat(
                                                data.quantityCount + 1
                                              );

                                              let newSelecteds = [];
                                              if (data.quantityCount >= 1) {
                                                newSelecteds =
                                                  data.quantityCount >= 1 &&
                                                  newSelecteds.concat(
                                                    itemSelectedRows,
                                                    data
                                                  );
                                                const itemSelectedFilteredRows =
                                                  newSelecteds &&
                                                  newSelecteds.length > 0
                                                    ? newSelecteds.filter(
                                                        (data) =>
                                                          !isEmpty(
                                                            data.itemName
                                                          )
                                                      )
                                                    : [];
                                                const itemSelectedArrays =
                                                  newSelecteds &&
                                                  itemSelectedFilteredRows &&
                                                  itemSelectedFilteredRows.length >
                                                    0
                                                    ? itemSelectedFilteredRows.map(
                                                        (data, index) => {
                                                          const discountedPrice =
                                                            data.quantityCount &&
                                                            data.purchasePrice &&
                                                            data.isWithTax ===
                                                              true
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.purchasePriceValue
                                                                )
                                                              : !isUndefined(
                                                                  data.quantityCount
                                                                ) &&
                                                                data.purchasePrice &&
                                                                (data.isWithoutTax ===
                                                                  "" ||
                                                                  data.isWithoutTax ===
                                                                    true)
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.purchasePrice
                                                                )
                                                              : isUndefined(
                                                                  data.quantityCount
                                                                ) &&
                                                                data.purchasePrice !==
                                                                  0
                                                              ? data.purchasePrice
                                                              : 0;
                                                          const discountPriceValue =
                                                            data.discountPrice !==
                                                            ""
                                                              ? Number(
                                                                  data.discountPrice
                                                                )
                                                              : 0;
                                                          const totalPriceData =
                                                            data.discountPrice !==
                                                              "" &&
                                                            data.discountPrice >
                                                              0
                                                              ? parseFloat(
                                                                  discountedPrice -
                                                                    discountPriceValue
                                                                )
                                                              : discountedPrice;
                                                          const taxPercentValues =
                                                            parseFloat(
                                                              data.taxPercentageName
                                                            );
                                                          const taxPercentNameValues =
                                                            parseFloat(
                                                              data.taxPercentageValue
                                                            );
                                                          const taxItemValue =
                                                            data.taxPercentageName
                                                              ? parseFloat(
                                                                  totalPriceData *
                                                                    taxPercentValues
                                                                )
                                                              : parseFloat(
                                                                  totalPriceData *
                                                                    taxPercentNameValues
                                                                );

                                                          const gstInclusion =
                                                            data.taxPercentageValue
                                                              ? Number(100) +
                                                                Number(
                                                                  data.taxPercentageValue
                                                                )
                                                              : Number(100) +
                                                                Number(
                                                                  data.taxPercentageName
                                                                );
                                                          const taxPriceData =
                                                            data.purchasePrice ==
                                                            0
                                                              ? 0
                                                              : (data &&
                                                                  data.taxPercentageName ===
                                                                    "Exempted") ||
                                                                (data &&
                                                                  data.taxPercentageName ===
                                                                    "None")
                                                              ? 0
                                                              : data.taxPercentageName !==
                                                                  undefined &&
                                                                (data.isWithoutTax ==
                                                                  "" ||
                                                                  data.isWithoutTax ==
                                                                    true)
                                                              ? parseFloat(
                                                                  taxItemValue /
                                                                    100
                                                                )
                                                              : data.taxPercentageName !==
                                                                  undefined &&
                                                                data.isWithTax ==
                                                                  true
                                                              ? Number(
                                                                  taxItemValue
                                                                ) /
                                                                Number(
                                                                  gstInclusion
                                                                ).toFixed(2)
                                                              : 0;

                                                          const purchasePrice =
                                                            data.isWithTax ==
                                                            true
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.purchasePriceValue -
                                                                    taxPriceData
                                                                )
                                                              : data.isWithoutTax ==
                                                                true
                                                              ? data.purchasePrice
                                                              : data.purchasePrice;
                                                          const totalSetAmountData =
                                                            taxPriceData !==
                                                              undefined &&
                                                            data.isWithoutTax ==
                                                              true
                                                              ? parseFloat(
                                                                  totalPriceData +
                                                                    taxPriceData
                                                                )
                                                              : data.isWithTax ==
                                                                  true &&
                                                                taxPriceData !==
                                                                  undefined &&
                                                                data.discountPrice >
                                                                  0
                                                              ? Number(
                                                                  totalPriceData
                                                                )
                                                              : data.isWithTax ==
                                                                  true &&
                                                                taxPriceData !==
                                                                  undefined
                                                              ? Number(
                                                                  purchasePrice
                                                                ) +
                                                                Number(
                                                                  taxPriceData
                                                                )
                                                              : totalPriceData;
                                                          const totalPrice =
                                                            totalSetAmountData;
                                                          return {
                                                            index: index + 1,
                                                            itemName:
                                                              data.itemName,
                                                            itemNameValue:
                                                              data.itemName,
                                                            itemDescription:
                                                              data.itemDescription,
                                                            itemId: data.itemId,
                                                            itemChecked:
                                                              data.quantityCount <
                                                              1
                                                                ? false
                                                                : true,
                                                            _id: data._id,
                                                            itemCode:
                                                              data.itemCode
                                                                ? data.itemCode
                                                                : "--",
                                                            salesPrice:
                                                              data.salesPrice
                                                                ? data.salesPrice
                                                                : "",
                                                            purchasePrice:
                                                              data.purchasePrice
                                                                ? parseFloat(
                                                                    purchasePrice
                                                                  ).toFixed(2)
                                                                : 0,
                                                            purchasePriceValue:
                                                              data.purchasePrice
                                                                ? data.purchasePriceValue
                                                                : "",
                                                            isWithTax:
                                                              data.isWithTax
                                                                ? data.isWithTax
                                                                : "",
                                                            isWithoutTax:
                                                              data.isWithoutTax
                                                                ? data.isWithoutTax
                                                                : "",
                                                            stockQTY:
                                                              data.noofStock
                                                                ? data.noofStock
                                                                : "--",
                                                            batchDetails:
                                                              data.batchDetails,
                                                            createdAt:
                                                              data.createdAt,
                                                            createdBy:
                                                              data.createdBy,
                                                            customFields:
                                                              data.customFields,
                                                            categoryId:
                                                              data.categoryId,
                                                            categoryName:
                                                              data.categoryName,
                                                            categoryNameValue:
                                                              data.categoryName,
                                                            taxPercentageId:
                                                              data.taxPercentageId !==
                                                                null ||
                                                              data.taxPercentageId !==
                                                                undefined
                                                                ? data.taxPercentageId
                                                                : "66f68f17cf8942d1531c55f4",
                                                            taxPercentageName:
                                                              data.taxPercentageName !==
                                                                null ||
                                                              data.taxPercentageName !==
                                                                undefined
                                                                ? data.taxPercentageName
                                                                : "0%",
                                                            taxPercentageValue:
                                                              data.taxPercentageValue,
                                                            serialMeasuringId:
                                                              data.serialMeasuringId,
                                                            serialMeasuringName:
                                                              data.serialMeasuringName,
                                                            image: data.image,
                                                            itemCodeValue:
                                                              data.itemCode,
                                                            salesPriceValue:
                                                              data.salesPrice,
                                                            // purchasePriceValue:
                                                            //   data.purchasePrice &&
                                                            //   parseFloat(
                                                            //     data.purchasePrice
                                                            //   ).toFixed(2),
                                                            discountPrice:
                                                              data.discountPrice
                                                                ? data.discountPrice
                                                                : 0,
                                                            discountPercentage:
                                                              data.discountPercentage
                                                                ? data.discountPercentage
                                                                : 0,
                                                            taxPercentage:
                                                              data.taxPercentage,
                                                            taxValue:
                                                              taxPriceData,
                                                            totalAmount:
                                                              totalPrice &&
                                                              parseFloat(
                                                                totalPrice
                                                              ).toFixed(2),
                                                            quantityCount:
                                                              data.quantityCount
                                                                ? data.quantityCount
                                                                : 1,
                                                            categoryIdValue:
                                                              data.categoryId,
                                                            hsnCode:
                                                              data.hsnCode,
                                                            descriptionValue:
                                                              data.description,
                                                            isProduct:
                                                              data.isProduct,
                                                            isService:
                                                              data.isService,
                                                            measuringId:
                                                              data.measuringId,
                                                            description:
                                                              data.description,
                                                            serialDetails:
                                                              data.serialDetails,
                                                            updatedAt:
                                                              data.updatedAt,
                                                            status: data.status,
                                                          };
                                                        }
                                                      )
                                                    : [];
                                                const filteredData =
                                                  Object.values(
                                                    itemSelectedArrays.reduce(
                                                      (acc, item) => {
                                                        if (
                                                          !acc[item._id] ||
                                                          acc[item._id]
                                                            .quantityCount <
                                                            item.quantityCount
                                                        ) {
                                                          acc[item._id] = item;
                                                        }
                                                        return acc;
                                                      },
                                                      {}
                                                    )
                                                  );
                                                setItemSelectedRows(
                                                  filteredData
                                                );

                                                setPageRender(!pageRender);
                                              }
                                            }
                                          }}
                                          className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                        >
                                          <h1 className="text-[15px] purchase-label font-semibold">
                                            +
                                          </h1>
                                        </p>
                                      </div>
                                      <div
                                        onClick={() => {
                                          setExpandable(true);
                                          setBatchDetailsArray(
                                            data.batchDetails
                                          );
                                        }}
                                        className="w-[55%] ml-2 border text-[#1677ff] border-blue-400 text-center  rounded-md pl-8 pr-8 p-2 cursor-pointer"
                                      >
                                        Show Batches{" "}
                                        <DownOutlined className="ml-1" />
                                      </div>
                                      {/* <PlusOutlined className="mr-1" /> Add */}
                                    </div>
                                  ) : (
                                    <div className="w-[100%] flex justify-between border border-1 text-center rounded-md p-1 cursor-pointer">
                                      <div className="flex">
                                        <p
                                          onClick={() => {
                                            if (data.serialDetails.length > 0) {
                                              setSerialModal(true);
                                              setSerialDetailsArray(data);
                                              // setSerialDetailsRows(
                                              //   data.serialDetails
                                              // );
                                              setSerialData([
                                                {
                                                  serialNo: "",
                                                  date: moment().format(
                                                    "Do MMM YYYY"
                                                  ),
                                                },
                                              ]);
                                              setSerialOpenStock("");
                                            } else {
                                              data.quantityCount = parseFloat(
                                                data.quantityCount - 1
                                              );
                                              let newSelecteds = [];
                                              newSelecteds =
                                                data.quantityCount < 1
                                                  ? itemSelectedRows.filter(
                                                      (item) =>
                                                        item._id !== data._id
                                                    )
                                                  : data.quantityCount >= 1 &&
                                                    newSelecteds.concat(
                                                      itemSelectedRows,
                                                      data
                                                    );

                                              const itemSelectedFilteredRows =
                                                newSelecteds &&
                                                newSelecteds.length > 0
                                                  ? newSelecteds.filter(
                                                      (data) =>
                                                        !isEmpty(data.itemName)
                                                    )
                                                  : [];

                                              const itemSelectedArrays =
                                                newSelecteds &&
                                                itemSelectedFilteredRows &&
                                                itemSelectedFilteredRows.length >
                                                  0
                                                  ? itemSelectedFilteredRows.map(
                                                      (data, index) => {
                                                        const discountedPrice =
                                                          data.quantityCount &&
                                                          data.purchasePrice &&
                                                          data.isWithTax ===
                                                            true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.purchasePriceValue
                                                              )
                                                            : !isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.purchasePrice &&
                                                              data.isWithoutTax ===
                                                                "" &&
                                                              data.isWithoutTax ===
                                                                true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.purchasePrice
                                                              )
                                                            : isUndefined(
                                                                data.quantityCount
                                                              ) &&
                                                              data.purchasePrice !==
                                                                0
                                                            ? data.purchasePrice
                                                            : 0;
                                                        const discountPriceValue =
                                                          data.discountPrice !==
                                                          ""
                                                            ? Number(
                                                                data.discountPrice
                                                              )
                                                            : 0;
                                                        const totalPriceData =
                                                          data.discountPrice !==
                                                            "" &&
                                                          data.discountPrice > 0
                                                            ? parseFloat(
                                                                discountedPrice -
                                                                  discountPriceValue
                                                              )
                                                            : discountedPrice;
                                                        const taxPercentValues =
                                                          parseFloat(
                                                            data.taxPercentageName
                                                          );
                                                        const taxPercentNameValues =
                                                          parseFloat(
                                                            data.taxPercentageValue
                                                          );
                                                        const taxItemValue =
                                                          data.taxPercentageName
                                                            ? parseFloat(
                                                                totalPriceData *
                                                                  taxPercentValues
                                                              )
                                                            : parseFloat(
                                                                totalPriceData *
                                                                  taxPercentNameValues
                                                              );

                                                        const gstInclusion =
                                                          data.taxPercentageValue
                                                            ? Number(100) +
                                                              Number(
                                                                data.taxPercentageValue
                                                              )
                                                            : Number(100) +
                                                              Number(
                                                                data.taxPercentageName
                                                              );
                                                        const taxPriceData =
                                                          data.purchasePrice ==
                                                          0
                                                            ? 0
                                                            : (data &&
                                                                data.taxPercentageName ===
                                                                  "Exempted") ||
                                                              (data &&
                                                                data.taxPercentageName ===
                                                                  "None")
                                                            ? 0
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              (data.isWithoutTax ==
                                                                "" ||
                                                                data.isWithoutTax ==
                                                                  true)
                                                            ? parseFloat(
                                                                taxItemValue /
                                                                  100
                                                              )
                                                            : data.taxPercentageName !==
                                                                undefined &&
                                                              data.isWithTax ==
                                                                true
                                                            ? Number(
                                                                taxItemValue
                                                              ) /
                                                              Number(
                                                                gstInclusion
                                                              ).toFixed(2)
                                                            : 0;

                                                        const purchasePrice =
                                                          data.isWithTax == true
                                                            ? parseFloat(
                                                                data.quantityCount *
                                                                  data.purchasePriceValue -
                                                                  taxPriceData
                                                              )
                                                            : data.isWithoutTax ==
                                                              true
                                                            ? data.purchasePrice
                                                            : data.purchasePrice;
                                                        const totalSetAmountData =
                                                          taxPriceData !==
                                                            undefined &&
                                                          data.isWithoutTax ==
                                                            true
                                                            ? parseFloat(
                                                                totalPriceData +
                                                                  taxPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined &&
                                                              data.discountPrice >
                                                                0
                                                            ? Number(
                                                                totalPriceData
                                                              )
                                                            : data.isWithTax ==
                                                                true &&
                                                              taxPriceData !==
                                                                undefined
                                                            ? Number(
                                                                purchasePrice
                                                              ) +
                                                              Number(
                                                                taxPriceData
                                                              )
                                                            : totalPriceData;
                                                        const totalPrice =
                                                          totalSetAmountData;

                                                        return {
                                                          index: index + 1,
                                                          itemName:
                                                            data.itemName,
                                                          itemNameValue:
                                                            data.itemName,
                                                          itemDescription:
                                                            data.itemDescription,
                                                          itemChecked:
                                                            data.quantityCount <
                                                            1
                                                              ? false
                                                              : true,
                                                          _id: data._id,
                                                          itemId: data.itemId,
                                                          itemCode:
                                                            data.itemCode
                                                              ? data.itemCode
                                                              : "--",
                                                          salesPrice:
                                                            data.salesPrice
                                                              ? data.salesPrice
                                                              : "",
                                                          purchasePrice:
                                                            data.purchasePrice
                                                              ? parseFloat(
                                                                  purchasePrice
                                                                ).toFixed(2)
                                                              : 0,
                                                          purchasePriceValue:
                                                            data.purchasePrice &&
                                                            parseFloat(
                                                              data.purchasePriceValue
                                                            ).toFixed(2),
                                                          isWithTax:
                                                            data.isWithTax
                                                              ? data.isWithTax
                                                              : "",
                                                          isWithoutTax:
                                                            data.isWithoutTax
                                                              ? data.isWithoutTax
                                                              : "",
                                                          stockQTY:
                                                            data.noofStock
                                                              ? data.noofStock
                                                              : "--",
                                                          batchDetails:
                                                            data.batchDetails,
                                                          createdAt:
                                                            data.createdAt,
                                                          createdBy:
                                                            data.createdBy,
                                                          customFields:
                                                            data.customFields,
                                                          categoryId:
                                                            data.categoryId,
                                                          categoryName:
                                                            data.categoryName,
                                                          categoryNameValue:
                                                            data.categoryName,
                                                          taxPercentageId:
                                                            data.taxPercentageId !==
                                                              null ||
                                                            data.taxPercentageId !==
                                                              undefined
                                                              ? data.taxPercentageId
                                                              : "66f68f17cf8942d1531c55f4",
                                                          taxPercentageName:
                                                            data.taxPercentageName !==
                                                              null ||
                                                            data.taxPercentageName !==
                                                              undefined
                                                              ? data.taxPercentageName
                                                              : "0%",
                                                          taxPercentageValue:
                                                            data.taxPercentageValue,
                                                          serialMeasuringId:
                                                            data.serialMeasuringId,
                                                          serialMeasuringName:
                                                            data.serialMeasuringName,
                                                          image: data.image,
                                                          itemCodeValue:
                                                            data.itemCode,
                                                          salesPriceValue:
                                                            data.salesPrice,
                                                          // purchasePriceValue:
                                                          //   data.purchasePrice &&
                                                          //   parseFloat(
                                                          //     data.purchasePrice
                                                          //   ).toFixed(2),
                                                          discountPrice:
                                                            data.discountPrice
                                                              ? data.discountPrice
                                                              : 0,
                                                          discountPercentage:
                                                            data.discountPercentage
                                                              ? data.discountPercentage
                                                              : 0,
                                                          taxPercentage:
                                                            data.taxPercentage,
                                                          taxValue:
                                                            taxPriceData,
                                                          totalAmount:
                                                            totalPrice &&
                                                            parseFloat(
                                                              totalPrice
                                                            ).toFixed(2),
                                                          quantityCount:
                                                            data.quantityCount
                                                              ? data.quantityCount
                                                              : 1,
                                                          categoryIdValue:
                                                            data.categoryId,
                                                          hsnCode: data.hsnCode,
                                                          descriptionValue:
                                                            data.description,
                                                          isProduct:
                                                            data.isProduct,
                                                          isService:
                                                            data.isService,
                                                          measuringId:
                                                            data.measuringId,
                                                          description:
                                                            data.description,
                                                          serialDetails:
                                                            data.serialDetails,
                                                          updatedAt:
                                                            data.updatedAt,
                                                          status: data.status,
                                                        };
                                                      }
                                                    )
                                                  : [];

                                              const filteredData =
                                                Object.values(
                                                  itemSelectedArrays.reduce(
                                                    (acc, item) => {
                                                      if (
                                                        !acc[item._id] ||
                                                        acc[item._id]
                                                          .quantityCount >
                                                          item.quantityCount
                                                      ) {
                                                        acc[item._id] = item;
                                                      }
                                                      return acc;
                                                    },
                                                    {}
                                                  )
                                                );
                                              setItemSelectedRows(filteredData);
                                              setPageRender(!pageRender);
                                            }
                                          }}
                                          className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                        >
                                          <h1 className="text-[15px] purchase-label font-semibold">
                                            -
                                          </h1>
                                        </p>
                                        <h1 className="text-[14px] font-semibold purchase-label pt-1 pr-3 pl-3">
                                          {data.quantityCount}
                                        </h1>
                                        <p
                                          onClick={() => {
                                            if (data.serialDetails.length > 0) {
                                              setSerialModal(true);
                                              setSerialDetailsArray(data);
                                              // setSerialDetailsRows(
                                              //   data.serialDetails
                                              // );
                                              setSerialData([
                                                {
                                                  serialNo: "",
                                                  date: moment().format(
                                                    "Do MMM YYYY"
                                                  ),
                                                },
                                              ]);
                                              setSerialOpenStock("");
                                            } else {
                                              data.quantityCount = parseFloat(
                                                data.quantityCount + 1
                                              );

                                              let newSelecteds = [];
                                              if (data.quantityCount >= 1) {
                                                newSelecteds =
                                                  data.quantityCount >= 1 &&
                                                  newSelecteds.concat(
                                                    itemSelectedRows,
                                                    data
                                                  );
                                                const itemSelectedFilteredRows =
                                                  newSelecteds &&
                                                  newSelecteds.length > 0
                                                    ? newSelecteds.filter(
                                                        (data) =>
                                                          !isEmpty(
                                                            data.itemName
                                                          )
                                                      )
                                                    : [];
                                                const itemSelectedArrays =
                                                  newSelecteds &&
                                                  itemSelectedFilteredRows &&
                                                  itemSelectedFilteredRows.length >
                                                    0
                                                    ? itemSelectedFilteredRows.map(
                                                        (data, index) => {
                                                          const discountedPrice =
                                                            data.quantityCount &&
                                                            data.purchasePrice &&
                                                            data.isWithTax ===
                                                              true
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.purchasePriceValue
                                                                )
                                                              : !isUndefined(
                                                                  data.quantityCount
                                                                ) &&
                                                                data.purchasePrice &&
                                                                (data.isWithoutTax ===
                                                                  "" ||
                                                                  data.isWithoutTax ===
                                                                    true)
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.purchasePrice
                                                                )
                                                              : isUndefined(
                                                                  data.quantityCount
                                                                ) &&
                                                                data.purchasePrice !==
                                                                  0
                                                              ? data.purchasePrice
                                                              : 0;
                                                          const discountPriceValue =
                                                            data.discountPrice !==
                                                            ""
                                                              ? Number(
                                                                  data.discountPrice
                                                                )
                                                              : 0;
                                                          const totalPriceData =
                                                            data.discountPrice !==
                                                              "" &&
                                                            data.discountPrice >
                                                              0
                                                              ? parseFloat(
                                                                  discountedPrice -
                                                                    discountPriceValue
                                                                )
                                                              : discountedPrice;
                                                          const taxPercentValues =
                                                            parseFloat(
                                                              data.taxPercentageName
                                                            );
                                                          const taxPercentNameValues =
                                                            parseFloat(
                                                              data.taxPercentageValue
                                                            );
                                                          const taxItemValue =
                                                            data.taxPercentageName
                                                              ? parseFloat(
                                                                  totalPriceData *
                                                                    taxPercentValues
                                                                )
                                                              : parseFloat(
                                                                  totalPriceData *
                                                                    taxPercentNameValues
                                                                );

                                                          const gstInclusion =
                                                            data.taxPercentageValue
                                                              ? Number(100) +
                                                                Number(
                                                                  data.taxPercentageValue
                                                                )
                                                              : Number(100) +
                                                                Number(
                                                                  data.taxPercentageName
                                                                );
                                                          const taxPriceData =
                                                            data.purchasePrice ==
                                                            0
                                                              ? 0
                                                              : (data &&
                                                                  data.taxPercentageName ===
                                                                    "Exempted") ||
                                                                (data &&
                                                                  data.taxPercentageName ===
                                                                    "None")
                                                              ? 0
                                                              : data.taxPercentageName !==
                                                                  undefined &&
                                                                (data.isWithoutTax ==
                                                                  "" ||
                                                                  data.isWithoutTax ==
                                                                    true)
                                                              ? parseFloat(
                                                                  taxItemValue /
                                                                    100
                                                                )
                                                              : data.taxPercentageName !==
                                                                  undefined &&
                                                                data.isWithTax ==
                                                                  true
                                                              ? Number(
                                                                  taxItemValue
                                                                ) /
                                                                Number(
                                                                  gstInclusion
                                                                ).toFixed(2)
                                                              : 0;

                                                          const purchasePrice =
                                                            data.isWithTax ==
                                                            true
                                                              ? parseFloat(
                                                                  data.quantityCount *
                                                                    data.purchasePriceValue -
                                                                    taxPriceData
                                                                )
                                                              : data.isWithoutTax ==
                                                                true
                                                              ? data.purchasePrice
                                                              : data.purchasePrice;
                                                          const totalSetAmountData =
                                                            taxPriceData !==
                                                              undefined &&
                                                            data.isWithoutTax ==
                                                              true
                                                              ? parseFloat(
                                                                  totalPriceData +
                                                                    taxPriceData
                                                                )
                                                              : data.isWithTax ==
                                                                  true &&
                                                                taxPriceData !==
                                                                  undefined &&
                                                                data.discountPrice >
                                                                  0
                                                              ? Number(
                                                                  totalPriceData
                                                                )
                                                              : data.isWithTax ==
                                                                  true &&
                                                                taxPriceData !==
                                                                  undefined
                                                              ? Number(
                                                                  purchasePrice
                                                                ) +
                                                                Number(
                                                                  taxPriceData
                                                                )
                                                              : totalPriceData;
                                                          const totalPrice =
                                                            totalSetAmountData;
                                                          return {
                                                            index: index + 1,
                                                            itemName:
                                                              data.itemName,
                                                            itemNameValue:
                                                              data.itemName,
                                                            itemDescription:
                                                              data.itemDescription,
                                                            itemChecked:
                                                              data.quantityCount <
                                                              1
                                                                ? false
                                                                : true,
                                                            _id: data._id,
                                                            itemId: data.itemId,
                                                            itemCode:
                                                              data.itemCode
                                                                ? data.itemCode
                                                                : "--",
                                                            salesPrice:
                                                              data.salesPrice
                                                                ? data.salesPrice
                                                                : "",
                                                            purchasePrice:
                                                              data.purchasePrice
                                                                ? parseFloat(
                                                                    purchasePrice
                                                                  ).toFixed(2)
                                                                : 0,
                                                            purchasePriceValue:
                                                              data.purchasePrice
                                                                ? parseFloat(
                                                                    data.purchasePriceValue
                                                                  ).toFixed(2)
                                                                : "",
                                                            isWithTax:
                                                              data.isWithTax
                                                                ? data.isWithTax
                                                                : "",
                                                            isWithoutTax:
                                                              data.isWithoutTax
                                                                ? data.isWithoutTax
                                                                : "",
                                                            stockQTY:
                                                              data.noofStock
                                                                ? data.noofStock
                                                                : "--",
                                                            batchDetails:
                                                              data.batchDetails,
                                                            createdAt:
                                                              data.createdAt,
                                                            createdBy:
                                                              data.createdBy,
                                                            customFields:
                                                              data.customFields,
                                                            categoryId:
                                                              data.categoryId,
                                                            categoryName:
                                                              data.categoryName,
                                                            categoryNameValue:
                                                              data.categoryName,
                                                            taxPercentageId:
                                                              data.taxPercentageId !==
                                                                null ||
                                                              data.taxPercentageId !==
                                                                undefined
                                                                ? data.taxPercentageId
                                                                : "66f68f17cf8942d1531c55f4",
                                                            taxPercentageName:
                                                              data.taxPercentageName !==
                                                                null ||
                                                              data.taxPercentageName !==
                                                                undefined
                                                                ? data.taxPercentageName
                                                                : "0%",
                                                            taxPercentageValue:
                                                              data.taxPercentageValue,
                                                            serialMeasuringId:
                                                              data.serialMeasuringId,
                                                            serialMeasuringName:
                                                              data.serialMeasuringName,
                                                            image: data.image,
                                                            itemCodeValue:
                                                              data.itemCode,
                                                            salesPriceValue:
                                                              data.salesPrice,
                                                            // purchasePriceValue:
                                                            //   data.purchasePrice &&
                                                            //   parseFloat(
                                                            //     data.purchasePrice
                                                            //   ).toFixed(2),
                                                            discountPrice:
                                                              data.discountPrice
                                                                ? data.discountPrice
                                                                : 0,
                                                            discountPercentage:
                                                              data.discountPercentage
                                                                ? data.discountPercentage
                                                                : 0,
                                                            taxPercentage:
                                                              data.taxPercentage,
                                                            taxValue:
                                                              taxPriceData,
                                                            totalAmount:
                                                              totalPrice &&
                                                              parseFloat(
                                                                totalPrice
                                                              ).toFixed(2),
                                                            quantityCount:
                                                              data.quantityCount
                                                                ? data.quantityCount
                                                                : 1,
                                                            categoryIdValue:
                                                              data.categoryId,
                                                            hsnCode:
                                                              data.hsnCode,
                                                            descriptionValue:
                                                              data.description,
                                                            isProduct:
                                                              data.isProduct,
                                                            isService:
                                                              data.isService,
                                                            measuringId:
                                                              data.measuringId,
                                                            description:
                                                              data.description,
                                                            serialDetails:
                                                              data.serialDetails,
                                                            updatedAt:
                                                              data.updatedAt,
                                                            status: data.status,
                                                          };
                                                        }
                                                      )
                                                    : [];
                                                const filteredData =
                                                  Object.values(
                                                    itemSelectedArrays.reduce(
                                                      (acc, item) => {
                                                        if (
                                                          !acc[item._id] ||
                                                          acc[item._id]
                                                            .quantityCount <
                                                            item.quantityCount
                                                        ) {
                                                          acc[item._id] = item;
                                                        }
                                                        return acc;
                                                      },
                                                      {}
                                                    )
                                                  );
                                                setItemSelectedRows(
                                                  filteredData
                                                );

                                                setPageRender(!pageRender);
                                              }
                                            }
                                          }}
                                          className="pl-3 pr-3 p-1 rounded-md bg-[#488dff] text-[#ffffff]"
                                        >
                                          <h1 className="text-[15px] purchase-label font-semibold">
                                            +
                                          </h1>
                                        </p>
                                      </div>
                                      <div className="bg-[#f8f9fc] border border-r-0 border-y-0 border-l-2 p-1 pl-4 pr-4">
                                        <h1 className="pl-2">
                                          {data.quantityCount &&
                                            data.quantityCount}
                                        </h1>
                                      </div>
                                      {/* <PlusOutlined className="mr-1" /> Add */}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr key={0} className="table-purchase-orders-row">
                            <td colSpan={7} className="text-center">
                              No Data found
                            </td>
                          </tr>
                        )}
                      </>
                    )}
                  </tbody>
                </table>
              </Col>
            </Row>
          </Col>

          <Divider
            style={{
              width: "104.5%",
              marginLeft: "-24px",
            }}
          />
        </Modal>

        {/* Add Serial Numbers Modal */}
        <Modal
          open={serialModal}
          title="Add Serial Numbers"
          onOk={() => handleSaveSerialItems()}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          onCancel={() => setSerialModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{
              borderWidth: "0.2px",
              width: "110%",
              marginLeft: "-24px",
              marginTop: "-6px",
            }}
          />
          <Col span={24}>
            <Row>
              <Col span={24} className="pr-4 mb-2">
                <Typography className="purchase-label mb-2">
                  Item Name
                </Typography>
                <Typography className="purchase-label font-semibold text-[14px] mb-1">
                  {serialDetailsArray ? serialDetailsArray.itemName : ""}
                </Typography>
              </Col>
              <Col span={12} className="pr-4 mb-2">
                <Typography className="purchase-label mb-1">
                  {" "}
                  Quantity
                </Typography>

                <Input
                  name="serialOpenStock"
                  value={serialOpenStock}
                  onChange={(e) => {
                    setSerialOpenStock(e.target.value);

                    if (e.target.value > 0) {
                      setSerialData((prev) => {
                        const newLength = Number(e.target.value);
                        const updated = [];

                        // Fill existing values first
                        prev.forEach((item, index) => {
                          if (index < newLength) {
                            updated.push(item);
                          }
                        });

                        // Fill remaining with empty serialNo
                        const extraCount = newLength - updated.length;
                        Array(extraCount)
                          .fill()
                          .forEach(() => {
                            updated.push({
                              serialNo: "",
                              date: moment().format("Do MMM YYYY"),
                            });
                          });

                        return updated;
                      });
                    } else if (e.target.value === "") {
                      setSerialData([
                        {
                          serialNo: "",
                          date: moment().format("Do MMM YYYY"),
                        },
                      ]);
                    }
                  }}
                  suffix={
                    <div className="bg-[#e9e9e9] h-[38px] mr-[-8px] pr-[6px] pl-[6px]">
                      {" "}
                      <h1 className="h-[20px] mt-[6px]">PCS</h1>
                    </div>
                  }
                  type="text"
                  className="p-2"
                  placeholder=""
                />
              </Col>

              <Col span={24} className="pr-4 mb-2">
                <div>
                  <table className="table-purchase-serial table-responsive">
                    <thead>
                      <tr className="table-row">
                        <th className="table-head">IMEI/Serial No</th>
                        <th className="table-head">Date Created</th>
                        <th className="table-head"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {serialData.map((data, index) => {
                        return (
                          <tr key={index} className="">
                            <td className="table-data flex justify-between">
                              <Input
                                name="serialNo"
                                value={data.fieldName}
                                placeholder="Enter Custom Field name"
                                // className="w-[90%]"
                                onChange={(e) =>
                                  handleSerialDataChange(e, "serialNo", index)
                                }
                              />
                            </td>
                            <td className="table-data">{data.date} </td>
                            <td className="table-data">
                              {" "}
                              <DeleteOutlined
                                onClick={() => removeSerialData(index)}
                                type="primary"
                                className="ml-3 p-2 cursor-pointer"
                                size={"large"}
                              />{" "}
                            </td>
                          </tr>
                        );
                      })}

                      <tr>
                        <td className="table-data">
                          <div
                            onClick={() => addSerialData()}
                            className="cursor-pointer text-[#1677ff]"
                          >
                            <PlusOutlined className="mr-2" />
                            Add New Serial No
                          </div>
                        </td>
                        <td className="table-data" colSpan={2}>
                          <div className="flex">
                            <BiQrScan className="mr-2 mt-1" />
                            <p>Scan Serial No</p>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Col>
            </Row>
          </Col>

          <Divider
            style={{
              borderWidth: "0.2px",
              marginTop: "-8px",
              width: "110%",
              marginLeft: "-24px",
            }}
          />
        </Modal>
        <Modal
          open={expandable}
          title=""
          onOk={() => setExpandable(false)}
          closeIcon
          maskClosable={false}
          cancelText={"Close"}
          width={"800px"}
          onCancel={() => setExpandable(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              {/* <OkBtn /> */}
            </>
          )}
        >
          <Col span={24}>
            <div className="font-label font-semibold text-[16px]">
              <h1>Batches</h1>
            </div>
          </Col>
          <Divider
            style={{
              borderWidth: "0.2px",
              width: "106.5%",
              marginLeft: "-24px",
              marginTop: "6px",
            }}
          />
          <Col span={24}>
            <Row className="mb-4 mt-[-3px]">
              <table className="table-sales-batch-serial border-1 table-responsive">
                <thead>
                  <tr>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      Batch No
                    </th>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      Measuring Unit
                    </th>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      Opening Stocks
                    </th>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      As Of Date
                    </th>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      Expiry Date
                    </th>
                    <th className="table-sales-batch-head uppercase text-[12px] font-medium">
                      Mfg Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {batchDetailsArray && batchDetailsArray.length > 0 ? (
                    batchDetailsArray.map((data, index) => {
                      return (
                        <tr key={index} className="table-purchase-row">
                          <td className="table-sales-batch-data">
                            {data.batchNo}
                          </td>
                          <td className="table-sales-batch-data">
                            {data.batchMeasuringUnitName}
                          </td>
                          <td className="table-sales-batch-data">
                            {data.batchOpeningStock}
                          </td>
                          <td className="table-sales-batch-data">
                            {data.batchasofDate
                              ? moment(data.batchasofDate).format("DD-MM-YYYY")
                              : ""}
                          </td>
                          <td className="table-sales-batch-data">
                            {data.batchExpDate
                              ? moment(data.batchExpDate).format("DD-MM-YYYY")
                              : ""}
                          </td>
                          <td className="table-sales-batch-data">
                            {data.batchMfgDate
                              ? moment(data.batchMfgDate).format("DD-MM-YYYY")
                              : ""}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr className="text-center" key={0}>
                      <td colSpan={6}>No data found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </Row>
          </Col>

          <Divider
            style={{
              borderWidth: "0.2px",
              marginTop: "-6px",
              width: "106.5%",
              marginLeft: "-24px",
            }}
          />
        </Modal>
        {/* New category modal */}
        <Modal
          open={itemCategoryModal}
          title={"Create Category"}
          onOk={() => {
            createCategory();
          }}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          okButtonProps={{
            disabled: isCategoryButtonDisabled ? true : false,
          }}
          width={450}
          onCancel={() => setItemCategoryModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{
              borderWidth: "0.2px",
              marginTop: "1px",
              width: "112%",
              marginLeft: "-24px",
            }}
          />
          <Col span={24} className="mt-[-5px]">
            <Typography
              className="uppercase mb-1"
              style={{
                fontFamily: "Poppins",
                fontSize: "12px",
              }}
            >
              Category Name
            </Typography>
            <Input
              name="categoryName"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="Enter Category Name"
              className="p-2"
            />
            <p className="text-start text-[red] mt-2 mb-3">
              {categoryValidations && isEmpty(categoryName)
                ? "The category name field is required"
                : ""}
            </p>
          </Col>
          {categoryAdditionalFields ? (
            <>
              {" "}
              <Col span={24} className="flex justify-end">
                <div
                  style={{
                    fontFamily: "Poppins",
                  }}
                  onClick={() => setCategoryAdditionalFields(false)}
                  className="cursor-pointer text-[#d54041] text-[13px]"
                >
                  Remove
                </div>
              </Col>
              <Col span={24}>
                <Typography
                  className="uppercase mb-1"
                  style={{
                    fontFamily: "Poppins",
                    fontSize: "12px",
                  }}
                >
                  Short Code
                </Typography>
                <Input
                  name="shortCode"
                  value={shortCode}
                  onChange={(e) => setShortCode(e.target.value)}
                  placeholder="Enter Short Code"
                  className="p-2"
                />
              </Col>
              <Col span={24} className="mb-[50px] mt-2">
                <Typography
                  className="uppercase mb-1"
                  style={{
                    fontFamily: "Poppins",
                    fontSize: "12px",
                  }}
                >
                  Description
                </Typography>
                <Input.TextArea
                  name="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter Description"
                  className="p-3"
                />
              </Col>
            </>
          ) : (
            <div
              style={{
                fontFamily: "Poppins",
              }}
              onClick={() => setCategoryAdditionalFields(true)}
              className="cursor-pointer flex text-[#4096ff] mt-2 text-[13px] mb-4"
            >
              <PlusOutlined className="mr-2" /> Additonal Fields
            </div>
          )}
        </Modal>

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
            <h1 className="text-center text-[18px] font-bold">
              Are you sure you want to leave this page?
            </h1>
            <p className="text-center text-[14px] mt-2">
              All unsaved changes will be lost!
            </p>
          </div>
        </Modal>
        {/* Purchase price Modal */}
        <Modal
          open={purchasePriceModal}
          title="Hide the Purchase price"
          onOk={() => {
            setPurchaseColumn(true);
            setPurchasePriceModal(false);
          }}
          closeIcon
          maskClosable={false}
          okText={"Save"}
          onCancel={() => setPurchasePriceModal(false)}
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          <Divider
            style={{
              borderWidth: "0.2px",
              width: "110%",
              marginLeft: "-24px",
              marginTop: "-4px",
            }}
          />

          <Col span={24} className="mb-10">
            <div className="">
              <Typography className="text-center text-[14px] purchase-label">
                Are you sure you want to hide the
              </Typography>
              <Typography className="text-center ml-2  purchase-label font-semibold text-[14px]">
                purchase price in Invoice .?
              </Typography>
            </div>
          </Col>
        </Modal>

        <CreateItems
          routeName="PurchaseOrders"
          modalOpen={createItemModal}
          modalClose={handleClose}
          itemCreated={handleItemCreate}
        />
      </Row>

      {/* <Prompt
        when={!isEmpty(purchaseData) || !isEmpty(totalSectionData)}
        message="Are you sure you want to leave?"
      /> */}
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

CreatePurchaseOrders.propTypes = {
  onSignin: PropTypes.any,
  location: PropTypes.any,
  recordsMetaData: PropTypes.any,
};

export default CreatePurchaseOrders;
