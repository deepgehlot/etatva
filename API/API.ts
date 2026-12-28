import useUserStore from "@/store/auth.store";

export let { accessToken: token } = useUserStore?.getState()?.user ?? {
  accessToken: undefined,
};

export const updateToken = (newToken: string) => (token = newToken);
const baseURL = "https://matrios.in/RB/api/";

export const AllAPI = {
  //Login
  Login: {
    url: `${baseURL}auth/send-otp`,
    method: "POST",
  },
  VerifyOTP: {
    url: `${baseURL}auth/verify-otp`,
    method: "POST",
  },
  DeleteAccount: {
    url: `${baseURL}app/vehicles/deleteUser?userId=:userId`,
    method: "DELETE",
  },

  //Profile
  GetProfileDetails: {
    url: `${baseURL}app/vehicles/profileDataByUserID?userId=:UserID`,
    method: "GET",
  },
  UpdateProfileDetails: {
    url: `${baseURL}app/vehicles/users/:UserID/profile`,
    method: "PATCH",
  },

  //Dashboard
  GetMapInformation: {
    url: `${baseURL}connector/getAllChargeMapDetails`,
    method: "GET",
  },
  GetChargersNearMe: {
    url: `${baseURL}app/vehicles/nearby`,
    method: "POST",
  },
  GetChargersBySearchAndFilter: {
    url: `${baseURL}app/vehicles/search-chargers`,
    method: "GET",
  },


  GetSingleStationInformation: {
    url: `${baseURL}app/vehicles/chargeStatus/:stationID?userId=:UserID`,
    method: "GET",
  },
  addFavoriteStation: {
    url: `${baseURL}app/vehicles/favorites/add`,
    method: "POST",
  },
  removeFavoriteStation: {
    url: `${baseURL}app/vehicles/favorites/remove`,
    method: "DELETE",
  },
  FavoriteStationList: {
    url: `${baseURL}app/vehicles/favorites?userId=:UserID`,
    method: "GET",
  },

  SendReview: {
    url: `${baseURL}app/vehicles/addReview`,
    method: "POST",
  },

  //Notification
  GetAllNotifications: {
    url: `${baseURL}app/vehicles/notifications/my?userId=:USerID`,
    method: "GET",
  },


  //History
  GetAllHistory: {
    url: `${baseURL}app/vehicles/history/:uid`,
    method: "GET",
  },

  //Charging
  GetEstimatedCost: {
    url: `${baseURL}app/vehicles/estimates`,
    method: "POST",
  },
  startCharging: {
    url: `${baseURL}app/vehicles/startSession`,
    method: "POST",
  },
  stopCharging: {
    url: `${baseURL}app/vehicles/stopSession`,
    method: "POST",
  },

  GetLiveData: {
    url: `${baseURL}app/vehicles/chargeLiveStatus?userId=:UserID&vehicleRegNo=:vehicleRegNo`,
    method: "GET",
  },

  GetChargingSession: {
    url: `${baseURL}app/vehicles/livePageData?userId=:userId`,
    method: "GET",
  },


  //vehicles
  GetAllVehicles: {
    url: `${baseURL}app/vehicles/allVehicles`,
    method: "GET",
  },
  GetUserAllVehicles: {
    url: `${baseURL}app/vehicles/userVehicles?userId=:userID`,
    method: "GET",
  },
  AddUserVehicle: {
    url: `${baseURL}app/vehicles/addVehicle`,
    method: "POST",
  },
  RemoveUserVehicle: {
    url: `${baseURL}app/vehicles/deleteVehicle/?userId=:userID&id=:id`,
    method: "DELETE",
  },
  UpdateVehicle: {
    url: `${baseURL}app/vehicles/updateUserVehicles?id=:VehicleID&userId=:UserID&registrationNumber=:newRegistrationNumber`,
    method: "PUT",
  },

  // Create Support Ticket
  CreateTicket: {
    url: `${baseURL}app/vehicles/tickets`,
    method: "POST",
  },
  GetAllTicket: {
    url: `${baseURL}app/vehicles/tickets/my?userId=:UserID`,
    method: "GET",
  },


  //Payment
  CreatePayment: {
    url: `${baseURL}app/vehicles/payment/create-order?amount=:amount&userId=:userID`,
    method: "POST",
  },
  VerifyPayment: {
    url: `${baseURL}app/vehicles/payment/verify`,
    method: "POST",
  },
  GetWalletHistory: {
    url: `${baseURL}app/vehicles/wallet/history?uid=:uid`,
    method: "GET",
  },
};
