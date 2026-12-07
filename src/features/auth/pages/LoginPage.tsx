import { zodResolver } from "@hookform/resolvers/zod";
import Language from "@mui/icons-material/Language";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { useAppSettings } from "../../../app/providers/AppSettingsContext";
import { semantic, targetSizes } from "../../../app/theme/tokens";
import { LoginShowcase } from "../components/LoginShowcase";
import { authStore } from "../store/authStore";
import {
  loginSchema,
  type LoginFormData,
} from "../schemas/loginSchema";
import { resolveSafeReturnPath } from "../utils/returnDestination";

/**
 * Login fields only (global theme tokens are intentionally untouched).
 *
 * 1. Height: the login inputs are sized to the design-system touch target
 *    (`targetSizes.touch`) so the control itself - not just its invisible
 *    hit-area expansion - meets the 44px minimum.
 * 2. Resting label (the visual placeholder): its transform is re-declared with
 *    the split `translateX() / translateY()` form. The global rule uses
 *    `translate(14px, calc(...))`, which the rtl stylis plugin cannot mirror
 *    (cssjanus stops at the `calc()` inside the second argument), so in AR the
 *    placeholder sat 14px *outside* the field. `translateX(14px)` is mirrored
 *    correctly, and the vertical inset keeps the same formula as the theme so
 *    the label stays optically centred with the input text.
 */
const loginInputHeight = targetSizes.touch;
const loginInputInset = `calc((${loginInputHeight}px - 1.4375em) / 2)`;

const loginFieldSx = {
  "& .MuiOutlinedInput-root.MuiOutlinedInput-root": {
    minHeight: loginInputHeight,
  },
  "& .MuiOutlinedInput-root:not(.MuiInputBase-multiline) .MuiOutlinedInput-input":
    {
      paddingBlock: loginInputInset,
    },
  "& .MuiInputLabel-root.MuiInputLabel-root:not(.MuiInputLabel-shrink)": {
    transform: `translateX(14px) translateY(${loginInputInset}) scale(1)`,
  },
} as const;

export function LoginPage() {
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { direction, language, setLanguage } = useAppSettings();

  const stateFrom = (location.state as { from?: unknown } | null)?.from;
  const rawFrom =
    typeof stateFrom === "string"
      ? stateFrom
      : new URLSearchParams(location.search).get("next");
  const returnTo = resolveSafeReturnPath(rawFrom, {
    allowPrefix: "/superadmin",
  });
  const isSuperAdminReturn = returnTo.startsWith("/superadmin");

  const handleToggleLanguage = () => {
    setLanguage(language === "en" ? "ar" : "en");
  };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      userName: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError("");

    try {
      const result = await authStore.login(data);

      if (!result.success) {
        setServerError(result.message);
        return;
      }

      navigate(returnTo, { replace: true });
    } catch {
      setServerError(t("login.serverError"));
    }
  };

  return (
    <Box
      dir={direction}
      sx={{
        minHeight: "100vh",
        display: "flex",
        overflowX: "hidden",
        backgroundColor: "background.default",
      }}
    >
      <LoginShowcase />

      <Box
        sx={{
          position: "relative",
          flex: 1,
          minWidth: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: { xs: 3, sm: 4, lg: 6 },
          py: { xs: 5, md: 6 },
        }}
      >
        <Tooltip
          title={
            language === "en"
              ? t("common.arabic")
              : t("common.english")
          }
        >
          <Button
            onClick={handleToggleLanguage}
            variant="outlined"
            size="small"
            startIcon={<Language fontSize="small" />}
            sx={{
              position: "absolute",
              insetInlineEnd: { xs: 16, sm: 32, lg: 48 },
              insetBlockStart: { xs: 6, md: 12 },
              textTransform: "none",
              color: "text.secondary",
              backgroundColor: "background.paper",
              minWidth: 0,
              px: 1.25,
              fontWeight: 600,
              fontSize: "0.8125rem",
            }}
          >
            {language === "ar" ? "عربي" : "EN"}
          </Button>
        </Tooltip>

        <Card
          sx={{
            width: "100%",
            maxWidth: 440,
            boxShadow: (theme) => theme.shadows[5],
          }}
        >
          <CardContent
            sx={{
              p: { xs: 3, sm: 4 },
              "&:last-child": { pb: { xs: 3, sm: 4 } },
            }}
          >
            <Stack spacing={3}>
              <Box
                sx={{
                  display: { xs: "flex", md: "none" },
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    backgroundImage: (theme) =>
                      // 6C-B: gradient starts at the raw brand primary so the
                      // white "M" keeps 6.29:1 at the light end (lifted start
                      // = 2.54:1); `primary.dark` end is unchanged.
                      `linear-gradient(135deg, ${semantic.brand.primary} 0%, ${theme.palette.primary.dark} 100%)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "primary.contrastText",
                    fontWeight: 700,
                    fontSize: "1.125rem",
                    lineHeight: 1,
                  }}
                >
                  M
                </Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    fontSize: "1.0625rem",
                    color: "text.primary",
                  }}
                >
                  {t("login.title")}
                </Typography>
              </Box>

              <Typography
                variant="h5"
                component="h1"
                sx={{
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: "text.primary",
                }}
              >
                {t("login.subtitle")}
              </Typography>

              {isSuperAdminReturn && (
                <Alert severity="info" icon={false} sx={{ borderRadius: 2 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 700, color: "text.primary" }}
                  >
                    {t("login.superAdminNoticeTitle")}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", mt: 0.5 }}
                  >
                    {t("login.superAdminNoticeDescription")}
                  </Typography>
                </Alert>
              )}

              {serverError && (
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                  {serverError}
                </Alert>
              )}

              <Box
                component="form"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                autoComplete="on"
                aria-busy={isSubmitting}
              >
                <Stack spacing={2.5}>
                  <TextField
                    label={t("login.username")}
                    fullWidth
                    size="medium"
                    autoComplete="username"
                    disabled={isSubmitting}
                    error={!!errors.userName}
                    helperText={errors.userName?.message}
                    sx={loginFieldSx}
                    {...register("userName")}
                  />

                  <TextField
                    label={t("login.password")}
                    type={showPassword ? "text" : "password"}
                    fullWidth
                    size="medium"
                    autoComplete="current-password"
                    disabled={isSubmitting}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    sx={loginFieldSx}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            {/* Window 3 (translations) is expected to add login.showPassword / login.hidePassword. */}
                            <IconButton
                              aria-label={
                                showPassword
                                  ? t("login.hidePassword")
                                  : t("login.showPassword")
                              }
                              onClick={() =>
                                setShowPassword((value) => !value)
                              }
                              onMouseDown={(event) =>
                                event.preventDefault()
                              }
                              disabled={isSubmitting}
                              edge="end"
                              size="small"
                            >
                              {showPassword ? (
                                <VisibilityOff fontSize="small" />
                              ) : (
                                <Visibility fontSize="small" />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    {...register("password")}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={isSubmitting}
                    sx={{
                      py: 1.25,
                      mt: 0.5,
                      minHeight: 48,
                      position: "relative",
                    }}
                  >
                    <Box
                      component="span"
                      sx={{ opacity: isSubmitting ? 0 : 1 }}
                    >
                      {t("login.signIn")}
                    </Box>
                    {isSubmitting && (
                      <CircularProgress
                        size={22}
                        color="inherit"
                        sx={{
                          position: "absolute",
                          inset: 0,
                          margin: "auto",
                        }}
                      />
                    )}
                  </Button>
                </Stack>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
