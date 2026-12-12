package com.prohori.app.feature.alerts

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * PROHORI Disaster Alerts & Warnings Screen
 * Displays verified meteorological & natural disaster warnings for Bangladesh.
 */
data class AlertUiModel(
    val id: String,
    val titleEn: String,
    val titleBn: String,
    val severity: String,
    val affectedAreas: String,
    val instructionEn: String,
    val instructionBn: String,
    val source: String,
    val isSevere: Boolean
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AlertsScreen(
    onBackClick: () -> Unit
) {
    var isBangla by remember { mutableStateOf(true) }

    val alerts = remember {
        listOf(
            AlertUiModel(
                id = "WARN-CYCLONE-01",
                titleEn = "Coastal Warning: Depression in Bay of Bengal",
                titleBn = "উপকূলীয় সতর্কতা: বঙ্গোপসাগরে নিম্নচাপ",
                severity = "SIGNAL 3",
                affectedAreas = "Cox's Bazar, Chattogram, Patuakhali, Barishal",
                instructionEn = "Fishing boats and coastal trawlers advised to remain in sheltered harbors until further notice.",
                instructionBn = "মাছ ধরার ট্রলার ও নৌকাগুলোকে পরবর্তী নির্দেশ না দেওয়া পর্যন্ত নিরাপদ আশ্রয়ে থাকতে বলা হয়েছে।",
                source = "Bangladesh Meteorological Department (BMD)",
                isSevere = true
            ),
            AlertUiModel(
                id = "WARN-FLOOD-02",
                titleEn = "Flash Flood Advisory: Surma & Kushiyara Basin",
                titleBn = "আকস্মিক বন্যা সতর্কতা: সুরমা ও কুশিয়ারা অববাহিকা",
                severity = "ADVISORY",
                affectedAreas = "Sylhet, Sunamganj, Netrokona",
                instructionEn = "River water levels expected to rise above danger marks. Store emergency drinking water.",
                instructionBn = "নদীর পানি বিপদসীমার উপর দিয়ে প্রবাহিত হতে পারে। জরুরি খাবার পানি ও শুকনো খাবার সংরক্ষণ করুন।",
                source = "Flood Forecasting and Warning Centre (FFWC)",
                isSevere = false
            )
        )
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        if (isBangla) "দুর্যোগ ও সরাসরি সতর্কতা" else "Disaster Alerts & Notices",
                        fontWeight = FontWeight.Bold
                    )
                },
                navigationIcon = {
                    IconButton(onClick = onBackClick) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    TextButton(onClick = { isBangla = !isBangla }) {
                        Text(
                            text = if (isBangla) "English" else "বাংলা",
                            color = MaterialTheme.colorScheme.primary,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            )
        }
    ) { paddingValues ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = if (isBangla) "বাংলাদেশ সরকারের দুর্যোগ ব্যবস্থাপনা অধিদপ্তর ও আবহাওয়া বার্তা"
                    else "Verified Advisories from Official Disaster Management Agencies",
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(modifier = Modifier.height(6.dp))
            }

            items(alerts) { alert ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = if (alert.isSevere) Color(0xFFFFF3E0) else MaterialTheme.colorScheme.surface
                    ),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    imageVector = if (alert.isSevere) Icons.Default.Warning else Icons.Default.CheckCircle,
                                    contentDescription = null,
                                    tint = if (alert.isSevere) Color(0xFFE65100) else Color(0xFF00897B),
                                    modifier = Modifier.size(20.dp)
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = alert.severity,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 12.sp,
                                    color = if (alert.isSevere) Color(0xFFE65100) else Color(0xFF00897B)
                                )
                            }
                            Text(
                                text = alert.source,
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }

                        Spacer(modifier = Modifier.height(8.dp))

                        Text(
                            text = if (isBangla) alert.titleBn else alert.titleEn,
                            fontWeight = FontWeight.Bold,
                            fontSize = 16.sp,
                            color = MaterialTheme.colorScheme.onSurface
                        )

                        Spacer(modifier = Modifier.height(6.dp))

                        Text(
                            text = (if (isBangla) "প্রভাবিত এলাকা: " else "Affected: ") + alert.affectedAreas,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFFC62828)
                        )

                        Spacer(modifier = Modifier.height(6.dp))

                        Text(
                            text = if (isBangla) alert.instructionBn else alert.instructionEn,
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            lineHeight = 18.sp
                        )
                    }
                }
            }

            item {
                Spacer(modifier = Modifier.height(20.dp))
            }
        }
    }
}
