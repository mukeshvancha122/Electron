from typing import Any, Dict, List, Optional

from pydantic import BaseModel


class MetricValue(BaseModel):
    current: float
    previous: Optional[float] = None
    change: Optional[float] = None
    trend: Optional[str] = None


class DashboardMetrics(BaseModel):
    campaign_success_rate: Optional[MetricValue] = None
    opportunities_generated: Optional[MetricValue] = None
    estimated_media_value: Optional[MetricValue] = None
    total_pitches: Optional[int] = None
    total_clients: Optional[int] = None
    conversion_rate: Optional[float] = None
    performance_trends: Optional[List[Dict]] = None


class ReportGenerateRequest(BaseModel):
    type: str  # campaign, client, channel, custom
    date_range: Dict[str, str]
    filters: Optional[Dict[str, Any]] = None
    format: str = "pdf"
