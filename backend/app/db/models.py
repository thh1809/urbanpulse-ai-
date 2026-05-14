from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, ForeignKey
from geoalchemy2 import Geometry
from app.db.session import Base
import enum
from datetime import datetime

class CategoryEnum(enum.Enum):
    cafe = "cafe"
    restaurant = "restaurant"
    bar = "bar"
    office = "office"
    university = "university"

class TimePeriodEnum(enum.Enum):
    morning = "morning"
    noon = "noon"
    evening = "evening"
    night = "night"

class Business(Base):
    __tablename__ = "businesses"

    id = Column(String, primary_key=True, index=True) # UUID or OSM ID
    name = Column(String, index=True)
    category = Column(Enum(CategoryEnum), index=True)
    sub_category = Column(String, nullable=True)
    lat = Column(Float)
    lng = Column(Float)
    geom = Column(Geometry('POINT', srid=4326))
    image_url = Column(String, nullable=True)
    rating = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class BusinessMetric(Base):
    __tablename__ = "business_metrics"

    id = Column(Integer, primary_key=True, autoincrement=True)
    business_id = Column(String, ForeignKey("businesses.id"), index=True)
    review_count = Column(Integer, default=0)
    rating = Column(Float, nullable=True)
    recorded_at = Column(DateTime, default=datetime.utcnow)

class HexArea(Base):
    __tablename__ = "hex_areas"

    h3_index = Column(String, primary_key=True, index=True)
    district = Column(String, index=True, nullable=True)
    geom = Column(Geometry('POLYGON', srid=4326))

class HexScore(Base):
    __tablename__ = "hex_scores"

    id = Column(Integer, primary_key=True, autoincrement=True)
    h3_index = Column(String, ForeignKey("hex_areas.h3_index"), index=True)
    period = Column(Enum(TimePeriodEnum), index=True)
    cafe_score = Column(Float, default=0.0)
    nightlife_score = Column(Float, default=0.0)
    activity_momentum = Column(Float, default=0.0)
    recorded_date = Column(DateTime, default=datetime.utcnow)
