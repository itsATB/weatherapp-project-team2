import axios from "axios";
import { API_BASE_URL } from "../common/constants";

function frameToken(token) {
  return `Bearer ${token}`;
}

function frameResponse(
  reqStatus = 0,
  reqPayLoad = "Invalid request. Please try again later.",
) {
  return { status: reqStatus, payLoad: reqPayLoad };
}

export async function signUpApi(
  firstName,
  lastName,
  username,
  phone,
  emailId,
  password,
) {
  let response = frameResponse();
  try {
    const url = `${API_BASE_URL}/user/signup`;
    const apiResponse = await axios.post(url, {
      firstName,
      lastName,
      username,
      phone,
      emailId,
      password,
    });

    if (apiResponse.status === 200) {
      response = frameResponse(1);
    }
  } catch (error) {
    if (error.response) {
      response = frameResponse(0, error.response.data.message);
    }
    console.error(error.message);
  } finally {
    return response;
  }
}

export async function resetPasswordApi(token, password) {
  let response = frameResponse();

  try {
    const url = "/backend-api/user/reset";
    const apiResponse = await axios.post(url, null, {
      params: { newPassword: password },
      headers: { Authorization: frameToken(token) },
    });

    if (apiResponse.status === 200) {
      response = frameResponse(1);
    }
  } catch (err) {
    if (err.response) {
      response = frameResponse(0, err.response.data.message);
    } else {
      console.error(err.message);
    }
  }

  return response;
}
