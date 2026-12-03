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

//login API from the backend
export const loginApi = async (username, password) => {
  let response = frameResponse();
  try {
    const url = `${API_BASE_URL}/user/login`;
    const apiResponse = await axios.post(url, { username, password });
    if (apiResponse.status === 200) {
      const payLoad = {
        token: apiResponse.headers.authorization, // the authorization token is present in response headers
        username: apiResponse.data.username,
      };
      response = frameResponse(1, payLoad);
    }
  } catch (err) {
    if (err.response) {
      response = frameResponse(0, err.response.data.message);
    }
  } finally {
    return response;
  }
};
